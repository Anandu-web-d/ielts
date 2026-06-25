import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Headphones, Mic, PenLine, Sparkles } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import FeedbackCard from '../components/FeedbackCard';
import './Results.css';
import '../components/FeedbackCard.css';

const SKILL_ICONS = {
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
};

export default function Results() {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);

  const fetchSubmission = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/submissions/${id}`);
      setSubmission(data);
      if (data.status === 'pending') {
        setPolling(true);
        setTimeout(() => fetchSubmission(), 3000);
      } else {
        setPolling(false);
        setLoading(false);
      }
    } catch {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchSubmission(); }, [fetchSubmission]);

  if (loading || submission?.status === 'pending') {
    return (
      <div className="results-loading fade-in">
        <div className="loading-card card">
          <Sparkles aria-hidden="true" className="loading-icon" />
          <div className="spinner" style={{ width: 52, height: 52 }} />
          <h1 className="heading-md">Evaluating your response</h1>
          <p className="text-muted">
            {submission?.skill === 'speaking'
              ? 'Transcribing your audio, measuring fluency, and preparing speaking feedback.'
              : 'Scoring band descriptors, grammar, vocabulary, and improvement priorities.'}
          </p>
          <div className="loading-steps">
            {(submission?.skill === 'speaking'
              ? ['Speech-to-text transcript', 'Pause and filler detection', 'Band score and better answer suggestions']
              : ['Band descriptor scoring', 'Grammar and sentence analysis', 'Vocabulary upgrades and rewrite guidance']
            ).map((step) => (
              <div key={step} className="loading-step">
                <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                <span>{step}</span>
              </div>
            ))}
          </div>
          {polling && <p className="text-sm text-muted">Auto-refreshing every 3 seconds.</p>}
        </div>
      </div>
    );
  }

  if (submission?.status === 'error' || !submission) {
    return (
      <div className="results-page fade-in">
        <section className="card results-error">
          <AlertTriangle aria-hidden="true" />
          <h1 className="heading-md">Evaluation failed</h1>
          <p className="text-muted">Something went wrong during evaluation. This may be due to API connectivity.</p>
          <Link to="/dashboard" className="btn btn-primary">
            <ArrowLeft aria-hidden="true" />
            Back to dashboard
          </Link>
        </section>
      </div>
    );
  }

  const SkillIcon = SKILL_ICONS[submission.skill] || Sparkles;

  return (
    <div className="results-page fade-in">
      <header className="results-header">
        <div>
          <div className="results-meta">
            <span className={`badge badge-${submission.skill}`}>
              <SkillIcon aria-hidden="true" />
              {submission.skill?.toUpperCase()}
            </span>
            <span>{new Date(submission.createdAt).toLocaleString()}</span>
          </div>
          <h1 className="heading-lg">{submission.test?.title || 'Practice results'}</h1>
        </div>
        <div className="results-actions">
          <Link to={`/practice/${submission.skill}`} className="btn btn-secondary">Practice again</Link>
          <Link to="/dashboard" className="btn btn-primary">
            Dashboard
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </header>

      <FeedbackCard submission={submission} />
    </div>
  );
}
