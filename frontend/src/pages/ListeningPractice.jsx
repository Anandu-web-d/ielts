import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import './Practice.css';

export default function ListeningPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=listening').then((r) => setTests(r.data)).catch(console.error);
  }, []);

  const startTest = (test) => { setSelected(test); setAnswers({}); setAudioStarted(false); };
  const setAnswer = (qNum, val) => setAnswers((a) => ({ ...a, [String(qNum)]: val }));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id, skill: 'listening', answers,
      });
      toast.success('Submitted!');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  if (!selected) {
    return (
      <div className="practice-page fade-in">
        <div className="practice-header">
          <span className="badge badge-listening" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>🎧 Listening Practice</span>
          <h1 className="heading-lg">Choose a Listening Test</h1>
          <p className="text-muted">Fill-blank and MCQ questions. Play audio once only in real exam conditions.</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tests.map((t) => (
            <button key={t._id} className="test-selector card" onClick={() => startTest(t)} id={`listening-test-${t._id}`}>
              <div>
                <div className="flex gap-2" style={{ marginBottom: '0.5rem' }}>
                  <span className={`badge badge-${t.difficulty === 'hard' ? 'danger' : t.difficulty === 'easy' ? 'success' : 'warning'}`}>{t.difficulty}</span>
                  <span className="text-muted text-sm">🎯 {t.listeningQuestions?.length || 0} questions</span>
                </div>
                <h3 className="heading-sm">{t.title}</h3>
              </div>
              <span style={{ color: 'var(--listening-color)', fontSize: '1.5rem' }}>→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const progress = Object.keys(answers).length;
  const total = selected.listeningQuestions?.length || 0;

  return (
    <div className="practice-page fade-in">
      <div className="writing-toolbar">
        <span className="heading-sm">{selected.title}</span>
        <span className="text-muted text-sm">{progress}/{total} answered</span>
      </div>
      <div className="progress-bar-track" style={{ marginBottom: '1.5rem' }}>
        <div className="progress-bar-fill" style={{ width: `${(progress / total) * 100}%`, background: 'var(--listening-color)' }} />
      </div>

      {/* Audio Player */}
      <div className="card audio-section">
        <h3 className="heading-sm" style={{ marginBottom: '1rem', color: 'var(--listening-color)' }}>🎧 Audio Recording</h3>
        <audio ref={audioRef} controls src={selected.audioUrl} className="audio-player"
          onPlay={() => setAudioStarted(true)} id="listening-audio" />
        {!audioStarted && (
          <p className="text-muted text-sm" style={{ marginTop: '0.75rem' }}>
            ℹ️ Press play to start. In real IELTS, audio is played once only.
          </p>
        )}
      </div>

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
        {selected.listeningQuestions?.map((q) => (
          <div key={q.questionNumber} className="question-block card">
            <p className="question-text">
              <span className="q-num">{q.questionNumber}.</span> {q.question}
            </p>
            {q.type === 'fill_blank' && (
              <input className="input" placeholder="Fill in the blank..." style={{ marginTop: '0.75rem' }}
                value={answers[q.questionNumber] || ''}
                onChange={(e) => setAnswer(q.questionNumber, e.target.value)}
                id={`lq-${q.questionNumber}-input`} />
            )}
            {q.type === 'mcq' && (
              <div className="options-group" style={{ marginTop: '0.75rem' }}>
                {q.options.map((opt) => (
                  <label key={opt} className={`option-label ${answers[q.questionNumber] === opt ? 'selected' : ''}`}>
                    <input type="radio" name={`lq${q.questionNumber}`} value={opt}
                      onChange={() => setAnswer(q.questionNumber, opt)} checked={answers[q.questionNumber] === opt} />
                    {opt}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex-between" style={{ marginTop: '1.5rem' }}>
        <button className="btn btn-secondary" onClick={() => setSelected(null)}>← Back</button>
        <button id="listening-submit-btn" className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? 'Submitting...' : '📤 Submit Answers'}
        </button>
      </div>
    </div>
  );
}
