import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import './Practice.css';

export default function WritingPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [essay, setEssay] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=writing').then((r) => setTests(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!started || timeLeft === null) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const t = setTimeout(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [started, timeLeft]);

  const startTest = (test) => {
    setSelected(test);
    setEssay('');
    setTimeLeft((test.timeLimit || 40) * 60);
    setStarted(true);
  };

  const wordCount = essay.trim() ? essay.trim().split(/\s+/).filter(Boolean).length : 0;
  const minWords = selected?.writingTask?.wordLimit || 250;

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (!essay.trim()) { toast.error('Please write your response'); return; }
    if (wordCount < minWords * 0.6) { toast.error(`Please write at least ${Math.ceil(minWords * 0.6)} words`); return; }
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id, skill: 'writing', writingAnswer: essay,
        timeTaken: (selected.timeLimit * 60) - (timeLeft || 0),
      });
      toast.success('Submitted! Processing your evaluation...');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  if (!started) {
    return (
      <div className="practice-page fade-in">
        <div className="practice-header">
          <div>
            <span className="badge badge-writing" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>✍️ Writing Practice</span>
            <h1 className="heading-lg">Choose a Writing Task</h1>
            <p className="text-muted">Select a task below to begin your timed writing session</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tests.map((t) => (
            <button key={t._id} className="test-selector card" onClick={() => startTest(t)} id={`writing-test-${t._id}`}>
              <div>
                <div className="flex gap-2" style={{ marginBottom: '0.5rem' }}>
                  <span className="badge badge-writing">Task {t.writingTask?.taskNumber}</span>
                  <span className={`badge badge-${t.difficulty === 'hard' ? 'danger' : t.difficulty === 'easy' ? 'success' : 'warning'}`}>
                    {t.difficulty}
                  </span>
                  <span className="text-muted text-sm">⏱ {t.timeLimit} min</span>
                </div>
                <h3 className="heading-sm">{t.title}</h3>
                <p className="text-muted text-sm" style={{ marginTop: '0.4rem' }}>
                  {t.writingTask?.prompt?.slice(0, 120)}...
                </p>
              </div>
              <span style={{ color: 'var(--primary-light)', fontSize: '1.5rem' }}>→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const timePct = timeLeft / ((selected?.timeLimit || 40) * 60);

  return (
    <div className="practice-page fade-in">
      {/* Toolbar */}
      <div className="writing-toolbar">
        <div className="flex gap-2" style={{ alignItems: 'center' }}>
          <span className="badge badge-writing">Task {selected?.writingTask?.taskNumber}</span>
          <span className="heading-sm">{selected?.title}</span>
        </div>
        <div className="writing-stats">
          <div className={`word-count ${wordCount >= minWords ? 'good' : wordCount >= minWords * 0.6 ? 'ok' : ''}`}>
            {wordCount} / {minWords} words
          </div>
          <div className={`timer ${timeLeft < 300 ? 'urgent' : timeLeft < 600 ? 'warning' : ''}`}>
            ⏱ {formatTime(timeLeft)}
          </div>
        </div>
      </div>

      <div className="progress-bar-track" style={{ marginBottom: '1.5rem' }}>
        <div className="progress-bar-fill" style={{
          width: `${timePct * 100}%`,
          background: timeLeft < 300 ? 'var(--danger)' : timeLeft < 600 ? 'var(--warning)' : undefined,
        }} />
      </div>

      {/* Prompt */}
      <div className="writing-prompt card">
        <h3 className="heading-sm" style={{ marginBottom: '0.75rem', color: 'var(--accent)' }}>📋 Task Prompt</h3>
        <p style={{ lineHeight: '1.8', color: 'var(--text-secondary)' }}>{selected?.writingTask?.prompt}</p>
        <p className="text-sm text-muted" style={{ marginTop: '0.75rem' }}>
          Write at least <strong style={{ color: 'var(--text-primary)' }}>{minWords} words</strong>
        </p>
      </div>

      {/* Editor */}
      <textarea
        id="writing-editor"
        className="input textarea writing-editor"
        placeholder="Begin your response here..."
        value={essay}
        onChange={(e) => setEssay(e.target.value)}
        style={{ minHeight: '340px', fontSize: '1rem', lineHeight: '1.8' }}
      />

      <div className="flex-between" style={{ marginTop: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => { setStarted(false); setSelected(null); }}>
          ← Back to Tests
        </button>
        <button
          id="writing-submit-btn"
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={submitting || wordCount < minWords * 0.6}
        >
          {submitting ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting...</> : '📤 Submit for AI Evaluation'}
        </button>
      </div>
    </div>
  );
}
