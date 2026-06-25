import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Headphones, Send, TrendingUp, Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import './Practice.css';

export default function ListeningPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [myStats, setMyStats] = useState(null);
  const audioRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=listening').then((res) => setTests(res.data)).catch(console.error);
    axiosInstance.get('/metrics/listening').then((res) => setMyStats(res.data)).catch(() => null);
  }, []);

  const startTest = (test) => {
    setSelected(test);
    setAnswers({});
    setAudioStarted(false);
  };

  const setAnswer = (questionNumber, value) => setAnswers((items) => ({ ...items, [String(questionNumber)]: value }));

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id,
        skill: 'listening',
        answers,
      });
      toast.success('Listening answers submitted.');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  if (!selected) {
    return (
      <div className="practice-page fade-in">
        <header className="practice-hero">
          <span className="eyebrow">
            <Headphones aria-hidden="true" />
            Listening lab
          </span>
          <h1 className="heading-lg">Choose a Listening test.</h1>
          <p className="text-muted">Practice with fill-blank and multiple-choice questions, realistic audio restrictions, and spelling-aware review.</p>
        </header>

        {myStats?.totalAttempts > 0 && (
          <div className="mini-stats-panel">
            <div className="mini-stat">
              <TrendingUp size={16} />
              <span>Avg Band</span>
              <strong>{myStats.avgBandScore ?? '--'}</strong>
            </div>
            <div className="mini-stat">
              <Headphones size={16} />
              <span>Tests Done</span>
              <strong>{myStats.totalAttempts}</strong>
            </div>
            {myStats.avgAccuracy != null && (
              <div className="mini-stat">
                <span>Accuracy</span>
                <strong>{myStats.avgAccuracy}%</strong>
              </div>
            )}
            {myStats.spellingErrors > 0 && (
              <div className="mini-stat" style={{ color: 'var(--danger)' }}>
                <span>Spelling errors</span>
                <strong>{myStats.spellingErrors}</strong>
              </div>
            )}
            <Link to="/metrics" className="mini-stat-link">
              Full Analytics →
            </Link>
          </div>
        )}

        <div className="test-list">
          {tests.map((test) => (
            <button key={test._id} className="test-selector card" onClick={() => startTest(test)} id={`listening-test-${test._id}`} type="button">
              <div>
                <div className="selector-meta">
                  <span className={`badge badge-${test.difficulty === 'hard' ? 'danger' : test.difficulty === 'easy' ? 'success' : 'warning'}`}>{test.difficulty}</span>
                  <span>{test.listeningQuestions?.length || 0} questions</span>
                </div>
                <h2>{test.title}</h2>
              </div>
              <ArrowRight aria-hidden="true" />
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
      <div className="practice-toolbar">
        <strong>{selected.title}</strong>
        <div className="practice-stats">
          <span>{progress}/{total} answered</span>
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${total ? (progress / total) * 100 : 0}%`, background: 'var(--listening-color)' }} />
      </div>

      <section className="audio-section card">
        <h2><Volume2 aria-hidden="true" /> Audio recording</h2>
        <audio ref={audioRef} controls src={selected.audioUrl} className="audio-player" onPlay={() => setAudioStarted(true)} id="listening-audio" />
        {!audioStarted && <p>Press play when you are ready. In exam mode, the recording is played once.</p>}
      </section>

      <div className="question-stack">
        {selected.listeningQuestions?.map((question) => (
          <div key={question.questionNumber} className="question-block card">
            <p className="question-text">
              <span className="q-num">{question.questionNumber}.</span> {question.question}
            </p>
            {question.type === 'fill_blank' && (
              <input
                className="input"
                placeholder="Fill in the blank..."
                value={answers[question.questionNumber] || ''}
                onChange={(event) => setAnswer(question.questionNumber, event.target.value)}
                id={`lq-${question.questionNumber}-input`}
              />
            )}
            {question.type === 'mcq' && (
              <div className="options-group">
                {question.options.map((option) => (
                  <label key={option} className={`option-label ${answers[question.questionNumber] === option ? 'selected' : ''}`}>
                    <input type="radio" name={`lq${question.questionNumber}`} value={option} onChange={() => setAnswer(question.questionNumber, option)} checked={answers[question.questionNumber] === option} />
                    {option}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="practice-footer-actions">
        <button className="btn btn-secondary" onClick={() => setSelected(null)} type="button">
          <ArrowLeft aria-hidden="true" />
          Back
        </button>
        <button id="listening-submit-btn" className="btn btn-primary" onClick={handleSubmit} disabled={submitting} type="button">
          <Send aria-hidden="true" />
          {submitting ? 'Submitting...' : 'Submit answers'}
        </button>
      </div>
    </div>
  );
}
