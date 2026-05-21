import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import './Practice.css';

export default function ReadingPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=reading').then((r) => setTests(r.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selected || timeLeft === null) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const t = setTimeout(() => setTimeLeft((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [selected, timeLeft]);

  const startTest = (test) => {
    setSelected(test);
    setAnswers({});
    setTimeLeft((test.timeLimit || 20) * 60);
  };

  const setAnswer = (qNum, val) => setAnswers((a) => ({ ...a, [String(qNum)]: val }));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id, skill: 'reading', answers,
        timeTaken: (selected.timeLimit * 60) - (timeLeft || 0),
      });
      toast.success('Submitted!');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (!selected) {
    return (
      <div className="practice-page fade-in">
        <div className="practice-header">
          <span className="badge badge-reading" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>📖 Reading Practice</span>
          <h1 className="heading-lg">Choose a Reading Passage</h1>
          <p className="text-muted">Academic and General Training passages with multiple question types</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tests.map((t) => (
            <button key={t._id} className="test-selector card" onClick={() => startTest(t)} id={`reading-test-${t._id}`}>
              <div>
                <div className="flex gap-2" style={{ marginBottom: '0.5rem' }}>
                  <span className={`badge badge-${t.difficulty === 'hard' ? 'danger' : t.difficulty === 'easy' ? 'success' : 'warning'}`}>{t.difficulty}</span>
                  <span className="text-muted text-sm">⏱ {t.timeLimit} min • {t.readingQuestions?.length || 0} questions</span>
                </div>
                <h3 className="heading-sm">{t.title}</h3>
              </div>
              <span style={{ color: 'var(--reading-color)', fontSize: '1.5rem' }}>→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const progress = Object.keys(answers).length;
  const total = selected.readingQuestions?.length || 0;

  return (
    <div className="practice-page reading-layout fade-in">
      {/* Toolbar */}
      <div className="writing-toolbar">
        <span className="heading-sm">{selected.title}</span>
        <div className="writing-stats">
          <span className="text-muted text-sm">{progress}/{total} answered</span>
          <div className={`timer ${timeLeft < 300 ? 'urgent' : ''}`}>⏱ {formatTime(timeLeft)}</div>
        </div>
      </div>
      <div className="progress-bar-track" style={{ marginBottom: '1.5rem' }}>
        <div className="progress-bar-fill" style={{ width: `${(progress / total) * 100}%`, background: 'var(--reading-color)' }} />
      </div>

      <div className="reading-columns">
        {/* Passage */}
        <div className="passage-panel card">
          <h3 className="heading-sm" style={{ marginBottom: '1rem', color: 'var(--reading-color)' }}>Reading Passage</h3>
          <div className="passage-text">{selected.passage}</div>
        </div>

        {/* Questions */}
        <div className="questions-panel">
          <h3 className="heading-sm" style={{ marginBottom: '1rem' }}>Questions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {selected.readingQuestions?.map((q) => (
              <div key={q.questionNumber} className="question-block card">
                <p className="question-text">
                  <span className="q-num">{q.questionNumber}.</span> {q.question}
                </p>
                {q.type === 'mcq' && (
                  <div className="options-group">
                    {q.options.map((opt) => (
                      <label key={opt} className={`option-label ${answers[q.questionNumber] === opt ? 'selected' : ''}`}>
                        <input type="radio" name={`q${q.questionNumber}`} value={opt}
                          onChange={() => setAnswer(q.questionNumber, opt)} checked={answers[q.questionNumber] === opt} />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {q.type === 'tfng' && (
                  <div className="options-group">
                    {['True', 'False', 'Not Given'].map((opt) => (
                      <label key={opt} className={`option-label ${answers[q.questionNumber] === opt ? 'selected' : ''}`}>
                        <input type="radio" name={`q${q.questionNumber}`} value={opt}
                          onChange={() => setAnswer(q.questionNumber, opt)} checked={answers[q.questionNumber] === opt} />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
                {(q.type === 'short_answer' || q.type === 'fill_blank') && (
                  <input className="input" placeholder="Your answer..." style={{ marginTop: '0.75rem' }}
                    value={answers[q.questionNumber] || ''}
                    onChange={(e) => setAnswer(q.questionNumber, e.target.value)}
                    id={`q-${q.questionNumber}-input`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex-between" style={{ marginTop: '1.5rem' }}>
            <button className="btn btn-secondary" onClick={() => setSelected(null)}>← Back</button>
            <button id="reading-submit-btn" className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : '📤 Submit Answers'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
