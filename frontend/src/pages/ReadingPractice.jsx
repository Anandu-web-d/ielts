import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, Send, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import './Practice.css';

export default function ReadingPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [myStats, setMyStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=reading').then((res) => setTests(res.data)).catch(console.error);
    axiosInstance.get('/metrics/reading').then((res) => setMyStats(res.data)).catch(() => null);
  }, []);

  useEffect(() => {
    if (!selected || timeLeft === null) return undefined;
    if (timeLeft <= 0) {
      handleSubmit();
      return undefined;
    }
    const timer = setTimeout(() => setTimeLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [selected, timeLeft]);

  const startTest = (test) => {
    setSelected(test);
    setAnswers({});
    setTimeLeft((test.timeLimit || 20) * 60);
  };

  const setAnswer = (questionNumber, value) => setAnswers((items) => ({ ...items, [String(questionNumber)]: value }));

  const handleSubmit = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/submissions', {
        testId: selected._id,
        skill: 'reading',
        answers,
        timeTaken: (selected.timeLimit * 60) - (timeLeft || 0),
      });
      toast.success('Reading answers submitted.');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  if (!selected) {
    return (
      <div className="practice-page fade-in">
        <header className="practice-hero">
          <span className="eyebrow">
            <BookOpen aria-hidden="true" />
            Reading trainer
          </span>
          <h1 className="heading-lg">Choose a Reading passage.</h1>
          <p className="text-muted">Academic and General passages with timed navigation, question-type analytics, and targeted review.</p>
        </header>

        {myStats?.totalAttempts > 0 && (
          <div className="mini-stats-panel">
            <div className="mini-stat">
              <TrendingUp size={16} />
              <span>Avg Band</span>
              <strong>{myStats.avgBandScore ?? '--'}</strong>
            </div>
            <div className="mini-stat">
              <BookOpen size={16} />
              <span>Tests Done</span>
              <strong>{myStats.totalAttempts}</strong>
            </div>
            {myStats.avgAccuracy != null && (
              <div className="mini-stat">
                <span>Accuracy</span>
                <strong>{myStats.avgAccuracy}%</strong>
              </div>
            )}
            <Link to="/metrics" className="mini-stat-link">
              Full Analytics →
            </Link>
          </div>
        )}

        <div className="test-list">
          {tests.map((test) => (
            <button key={test._id} className="test-selector card" onClick={() => startTest(test)} id={`reading-test-${test._id}`} type="button">
              <div>
                <div className="selector-meta">
                  <span className={`badge badge-${test.difficulty === 'hard' ? 'danger' : test.difficulty === 'easy' ? 'success' : 'warning'}`}>{test.difficulty}</span>
                  <span><Clock3 aria-hidden="true" /> {test.timeLimit} min</span>
                  <span>{test.readingQuestions?.length || 0} questions</span>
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
  const total = selected.readingQuestions?.length || 0;

  return (
    <div className="practice-page reading-layout fade-in">
      <div className="practice-toolbar">
        <strong>{selected.title}</strong>
        <div className="practice-stats">
          <span>{progress}/{total} answered</span>
          <span className={`timer ${timeLeft < 300 ? 'urgent' : ''}`}><Clock3 aria-hidden="true" /> {formatTime(timeLeft || 0)}</span>
        </div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${total ? (progress / total) * 100 : 0}%`, background: 'var(--reading-color)' }} />
      </div>

      <div className="reading-columns">
        <article className="passage-panel card">
          <h2>Reading passage</h2>
          <div className="passage-text">{selected.passage}</div>
        </article>

        <section className="questions-panel">
          <h2>Questions</h2>
          <div className="question-stack">
            {selected.readingQuestions?.map((question) => (
              <div key={question.questionNumber} className="question-block card">
                <p className="question-text">
                  <span className="q-num">{question.questionNumber}.</span> {question.question}
                </p>
                {question.type === 'mcq' && (
                  <div className="options-group">
                    {question.options.map((option) => (
                      <label key={option} className={`option-label ${answers[question.questionNumber] === option ? 'selected' : ''}`}>
                        <input type="radio" name={`q${question.questionNumber}`} value={option} onChange={() => setAnswer(question.questionNumber, option)} checked={answers[question.questionNumber] === option} />
                        {option}
                      </label>
                    ))}
                  </div>
                )}
                {question.type === 'tfng' && (
                  <div className="options-group">
                    {['True', 'False', 'Not Given'].map((option) => (
                      <label key={option} className={`option-label ${answers[question.questionNumber] === option ? 'selected' : ''}`}>
                        <input type="radio" name={`q${question.questionNumber}`} value={option} onChange={() => setAnswer(question.questionNumber, option)} checked={answers[question.questionNumber] === option} />
                        {option}
                      </label>
                    ))}
                  </div>
                )}
                {(question.type === 'short_answer' || question.type === 'fill_blank') && (
                  <input
                    className="input"
                    placeholder="Your answer..."
                    value={answers[question.questionNumber] || ''}
                    onChange={(event) => setAnswer(question.questionNumber, event.target.value)}
                    id={`q-${question.questionNumber}-input`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="practice-footer-actions">
            <button className="btn btn-secondary" onClick={() => setSelected(null)} type="button">
              <ArrowLeft aria-hidden="true" />
              Back
            </button>
            <button id="reading-submit-btn" className="btn btn-primary" onClick={handleSubmit} disabled={submitting} type="button">
              <Send aria-hidden="true" />
              {submitting ? 'Submitting...' : 'Submit answers'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
