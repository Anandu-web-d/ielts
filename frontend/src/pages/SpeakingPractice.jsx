import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import AudioRecorder from '../components/AudioRecorder';
import toast from 'react-hot-toast';
import './Practice.css';

export default function SpeakingPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [phase, setPhase] = useState('select'); // select | prep | record | done
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=speaking').then((r) => setTests(r.data)).catch(console.error);
  }, []);

  // Prep countdown
  useEffect(() => {
    if (phase !== 'prep') return;
    if (prepTime <= 0) { setPhase('record'); return; }
    const t = setTimeout(() => setPrepTime((p) => p - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, prepTime]);

  const startTest = (test) => {
    setSelected(test);
    setPrepTime(60);
    setPhase('prep');
  };

  const handleRecordingComplete = async (audioBlob, duration) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      // Let Axios detect ContentType from FormData — do NOT set it manually
      formData.append('audio', audioBlob, 'speaking.webm');
      formData.append('testId', selected._id);
      formData.append('timeTaken', String(duration));

      const { data } = await axiosInstance.post('/speaking', formData);
      toast.success('Recording submitted! Transcribing with Whisper AI...');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  if (phase === 'select') {
    return (
      <div className="practice-page fade-in">
        <div className="practice-header">
          <span className="badge badge-speaking" style={{ marginBottom: '0.5rem', display: 'inline-flex' }}>🎤 Speaking Practice</span>
          <h1 className="heading-lg">Choose a Speaking Task</h1>
          <p className="text-muted">You'll get 60 seconds to prepare, then record your response</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tests.map((t) => (
            <button key={t._id} className="test-selector card" onClick={() => startTest(t)} id={`speaking-test-${t._id}`}>
              <div>
                <div className="flex gap-2" style={{ marginBottom: '0.5rem' }}>
                  <span className="badge badge-speaking">Part {t.speakingTopic?.part}</span>
                  <span className="text-muted text-sm">🎤 {t.speakingTopic?.topic}</span>
                </div>
                <h3 className="heading-sm">{t.title}</h3>
              </div>
              <span style={{ color: 'var(--speaking-color)', fontSize: '1.5rem' }}>→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'prep') {
    return (
      <div className="practice-page fade-in">
        <div className="speaking-phase-header">
          <span className="badge badge-speaking">Part {selected?.speakingTopic?.part}</span>
          <h2 className="heading-md" style={{ margin: '0.5rem 0' }}>Preparation Time</h2>
          <div className="prep-timer">{prepTime}s</div>
          <p className="text-muted">Read the cue card carefully. Recording starts automatically.</p>
        </div>

        <div className="cue-card card">
          <h3 className="heading-sm" style={{ marginBottom: '1rem', color: 'var(--speaking-color)' }}>📋 Cue Card</h3>
          <pre className="cue-text">{selected?.speakingTopic?.cueCard}</pre>
        </div>

        {selected?.speakingTopic?.followUpQuestions?.length > 0 && (
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Follow-up Questions (Part 3)</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {selected.speakingTopic.followUpQuestions.map((q, i) => (
                <li key={i} style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {i + 1}. {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button className="btn btn-speaking btn-lg" onClick={() => setPhase('record')} id="skip-prep-btn"
          style={{ background: 'linear-gradient(135deg, var(--speaking-color), #ea580c)', color: 'white' }}>
          Skip Preparation → Start Recording
        </button>
      </div>
    );
  }

  return (
    <div className="practice-page fade-in">
      <div className="speaking-phase-header">
        <span className="badge badge-speaking">Part {selected?.speakingTopic?.part}</span>
        <h2 className="heading-md" style={{ margin: '0.5rem 0' }}>Recording</h2>
        <p className="text-muted">Speak clearly and at a natural pace. Maximum 2 minutes.</p>
      </div>

      <div className="cue-card card" style={{ marginBottom: '1.5rem' }}>
        <pre className="cue-text">{selected?.speakingTopic?.cueCard}</pre>
      </div>

      {submitting ? (
        <div className="card flex-center" style={{ padding: '3rem', flexDirection: 'column', gap: '1rem' }}>
          <div className="spinner" style={{ width: 48, height: 48 }} />
          <p className="text-muted">Submitting recording for Whisper transcription...</p>
        </div>
      ) : (
        <AudioRecorder onRecordingComplete={handleRecordingComplete} maxDuration={120} />
      )}
    </div>
  );
}
