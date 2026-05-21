import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import FeedbackCard from '../components/FeedbackCard';
import './Results.css';

const SKILL_ICONS = { reading: '📖', listening: '🎧', writing: '✍️', speaking: '🎤' };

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
          <div className="spinner" style={{ width: 56, height: 56 }} />
          <h2 className="heading-md">Evaluating Your Response</h2>
          <p className="text-muted">
            {submission?.skill === 'speaking'
              ? 'Whisper AI is transcribing your audio, then GPT-4o will score it...'
              : 'Running parallel GPT-4o evaluation and grammar analysis...'}
          </p>
          <div className="loading-steps">
            {submission?.skill === 'writing' && [
              '🤖 GPT-4o scoring task achievement, coherence, vocabulary, grammar...',
              '📝 LanguageTool checking grammar errors in parallel...',
              '📊 Analyzing word count, sentence variety, lexical diversity...',
            ].map((step, i) => (
              <div key={i} className="loading-step">
                <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                <span>{step}</span>
              </div>
            ))}
            {submission?.skill === 'speaking' && [
              '🎙️ Whisper-1 transcribing audio with verbose_json timestamps...',
              '⏸️ Detecting pauses from segment timestamps...',
              '🤖 GPT-4o evaluating fluency, pronunciation, vocabulary...',
            ].map((step, i) => (
              <div key={i} className="loading-step">
                <div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
                <span>{step}</span>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
            {polling ? 'Auto-refreshing every 3 seconds...' : ''}
          </p>
        </div>
      </div>
    );
  }

  if (submission?.status === 'error') {
    return (
      <div className="results-page fade-in">
        <div className="card" style={{ textAlign: 'center', padding: '3rem', borderColor: 'var(--danger)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h2 className="heading-md">Evaluation Failed</h2>
          <p className="text-muted" style={{ margin: '0.75rem 0 1.5rem' }}>
            Something went wrong during evaluation. This may be due to API connectivity.
          </p>
          <Link to="/dashboard" className="btn btn-primary">← Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="results-page fade-in">
      <div className="results-header">
        <div>
          <div className="flex gap-2" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
            <span className={`badge badge-${submission?.skill}`}>
              {SKILL_ICONS[submission?.skill]} {submission?.skill?.toUpperCase()}
            </span>
            <span className="text-muted text-sm">
              {new Date(submission?.createdAt).toLocaleString()}
            </span>
          </div>
          <h1 className="heading-lg">{submission?.test?.title || 'Practice Results'}</h1>
        </div>
        <div className="flex gap-2">
          <Link to={`/practice/${submission?.skill}`} className="btn btn-secondary">
            Practice Again
          </Link>
          <Link to="/dashboard" className="btn btn-primary">
            Dashboard →
          </Link>
        </div>
      </div>

      <FeedbackCard submission={submission} />
    </div>
  );
}
