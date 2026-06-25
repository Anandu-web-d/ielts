import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock3, FileText, PenLine, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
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
    axiosInstance.get('/tests?skill=writing').then((res) => setTests(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!started || timeLeft === null) return undefined;
    if (timeLeft <= 0) {
      handleSubmit();
      return undefined;
    }
    const timer = setTimeout(() => setTimeLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [started, timeLeft]);

  const startTest = (test) => {
    setSelected(test);
    setEssay('');
    setTimeLeft((test.timeLimit || 40) * 60);
    setStarted(true);
  };

  const wordCount = essay.trim() ? essay.trim().split(/\s+/).filter(Boolean).length : 0;
  const minWords = selected?.writingTask?.wordLimit || 250;
  const timePct = selected ? Math.max((timeLeft || 0) / ((selected.timeLimit || 40) * 60), 0) : 1;

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (!selected) return;
    if (!essay.trim()) {
      toast.error('Please write your response first.');
      return;
    }
    if (wordCount < minWords * 0.6) {
      toast.error(`Write at least ${Math.ceil(minWords * 0.6)} words before submitting.`);
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id,
        skill: 'writing',
        writingAnswer: essay,
        timeTaken: (selected.timeLimit * 60) - (timeLeft || 0),
      });
      toast.success('Submitted for examiner-style evaluation.');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  if (!started) {
    return (
      <div className="practice-page fade-in">
        <header className="practice-hero">
          <span className="eyebrow">
            <PenLine aria-hidden="true" />
            AI writing checker
          </span>
          <h1 className="heading-lg">Choose a Writing task.</h1>
          <p className="text-muted">Timed Task 1 and Task 2 practice with band descriptors, sentence-level feedback, and a polished rewrite after submission.</p>
        </header>

        <div className="test-list">
          {tests.map((test) => (
            <button key={test._id} className="test-selector card" onClick={() => startTest(test)} id={`writing-test-${test._id}`} type="button">
              <div>
                <div className="selector-meta">
                  <span className="badge badge-writing">Task {test.writingTask?.taskNumber}</span>
                  <span className={`badge badge-${test.difficulty === 'hard' ? 'danger' : test.difficulty === 'easy' ? 'success' : 'warning'}`}>
                    {test.difficulty}
                  </span>
                  <span><Clock3 aria-hidden="true" /> {test.timeLimit} min</span>
                </div>
                <h2>{test.title}</h2>
                <p>{test.writingTask?.prompt?.slice(0, 150)}...</p>
              </div>
              <ArrowRight aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="practice-page fade-in">
      <div className="practice-toolbar">
        <div>
          <span className="badge badge-writing">Task {selected?.writingTask?.taskNumber}</span>
          <strong>{selected?.title}</strong>
        </div>
        <div className="practice-stats">
          <span className={`word-count ${wordCount >= minWords ? 'good' : wordCount >= minWords * 0.6 ? 'ok' : ''}`}>
            {wordCount} / {minWords} words
          </span>
          <span className={`timer ${timeLeft < 300 ? 'urgent' : timeLeft < 600 ? 'warning' : ''}`}>
            <Clock3 aria-hidden="true" /> {formatTime(timeLeft || 0)}
          </span>
        </div>
      </div>

      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{
            width: `${timePct * 100}%`,
            background: timeLeft < 300 ? 'var(--danger)' : timeLeft < 600 ? 'var(--warning)' : undefined,
          }}
        />
      </div>

      <section className="writing-prompt card">
        <h2><FileText aria-hidden="true" /> Task prompt</h2>
        <p>{selected?.writingTask?.prompt}</p>
        <span>Write at least {minWords} words.</span>
      </section>

      <textarea
        id="writing-editor"
        className="input textarea writing-editor"
        placeholder="Begin your response here..."
        value={essay}
        onChange={(event) => setEssay(event.target.value)}
      />

      <div className="practice-footer-actions">
        <button className="btn btn-secondary" onClick={() => { setStarted(false); setSelected(null); }} type="button">
          <ArrowLeft aria-hidden="true" />
          Back to tasks
        </button>
        <button
          id="writing-submit-btn"
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={submitting || wordCount < minWords * 0.6}
          type="button"
        >
          {submitting ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Submitting...</> : <><Send aria-hidden="true" /> Submit for evaluation</>}
        </button>
      </div>
    </div>
  );
}
