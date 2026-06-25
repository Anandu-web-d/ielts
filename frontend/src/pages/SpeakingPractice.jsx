import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardCheck, ExternalLink, Mic, PlayCircle, Send, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';
import AudioRecorder from '../components/AudioRecorder';
import './Practice.css';
import './SpeakingPractice.css';

const PART_INFO = {
  1: {
    label: 'Part 1 — Introduction',
    desc: 'Answer questions about familiar topics: home, family, work, hobbies. Lasts 4–5 minutes.',
    color: '#0f8ca8',
    tips: [
      'Give extended answers — avoid yes/no replies.',
      'Use present tense and personal examples.',
      'Aim for 2–4 sentences per answer.',
    ],
  },
  2: {
    label: 'Part 2 — Long Turn',
    desc: 'Speak for 1–2 minutes from a cue card. You have 1 minute to prepare.',
    color: '#ea580c',
    tips: [
      'Address all cue card bullet points.',
      'Use a clear structure: intro → main → conclusion.',
      'Speak for the full 2 minutes.',
    ],
  },
  3: {
    label: 'Part 3 — Discussion',
    desc: 'Discuss abstract ideas related to Part 2 topic. Lasts 4–5 minutes.',
    color: '#7c3aed',
    tips: [
      'Give opinions with reasons and examples.',
      'Use discourse markers: "However", "On the other hand".',
      'Show range with complex vocabulary.',
    ],
  },
};

const SPEAKING_RESOURCES = [
  { type: 'youtube', title: 'Full IELTS Speaking Mock Interview Band 8', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=MNkHe4V0rJk', tag: 'Mock Interview' },
  { type: 'youtube', title: 'IELTS Speaking Part 2 Tips — Band 9', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=ApF5kTJMQpY', tag: 'Part 2' },
  { type: 'youtube', title: 'Fluency & Coherence — Score High', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=TrXBrsMJ6fg', tag: 'Fluency' },
  { type: 'youtube', title: 'Cue Card Topics 2025 — Practice', channel: 'IELTS Ryan', url: 'https://www.youtube.com/watch?v=FmNS-yz9DvQ', tag: 'Cue Cards' },
  { type: 'web', title: 'IELTS Speaking Band Descriptors (Official)', source: 'IELTS.org', url: 'https://www.ielts.org/usa/ielts-for-test-takers/ielts-test-format/ielts-speaking-test', tag: 'Official' },
  { type: 'web', title: '200+ Speaking Part 2 Topics', source: 'IELTS Buddy', url: 'https://www.ieltsbuddy.com/ielts-speaking-part-2.html', tag: 'Topics' },
];

export default function SpeakingPractice() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [prepTime, setPrepTime] = useState(60);
  const [phase, setPhase] = useState('select'); // select | prep | record
  const [submitting, setSubmitting] = useState(false);
  const [myStats, setMyStats] = useState(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get('/tests?skill=speaking').then((res) => setTests(res.data)).catch(console.error);
    axiosInstance.get('/metrics/speaking').then((res) => setMyStats(res.data)).catch(() => null);
  }, []);

  useEffect(() => {
    if (phase !== 'prep') return undefined;
    if (prepTime <= 0) { setPhase('record'); return undefined; }
    const timer = setTimeout(() => setPrepTime((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, prepTime]);

  const startTest = (test) => {
    setSelected(test);
    setPrepTime(60);
    setAttemptCount(0);
    setPhase('prep');
  };

  const handleRecordingComplete = async (audioBlob, duration) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'speaking.webm');
      formData.append('testId', selected._id);
      formData.append('timeTaken', String(duration));
      const { data } = await axiosInstance.post('/speaking', formData);
      toast.success('Recording submitted! AI is evaluating…');
      navigate(`/results/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
      setSubmitting(false);
    }
  };

  const partInfo = selected?.speakingTopic?.part ? PART_INFO[selected.speakingTopic.part] : null;

  // ── SELECT ───────────────────────────────────────────────────────────────────
  if (phase === 'select') {
    return (
      <div className="practice-page speaking-select fade-in">
        <header className="practice-hero speaking-hero">
          <span className="eyebrow"><Mic size={14} /> Speaking examiner</span>
          <h1 className="heading-lg">Choose a Speaking task.</h1>
          <p className="text-muted">Prepare with cue-card timing, follow-up questions, transcript review, fluency scoring, and band prediction.</p>
        </header>

        {/* Mini stats */}
        {myStats?.totalAttempts > 0 && (
          <div className="mini-stats-panel">
            <div className="mini-stat"><TrendingUp size={16} /><span>Avg Band</span><strong>{myStats.avgBandScore ?? '--'}</strong></div>
            <div className="mini-stat"><Mic size={16} /><span>Sessions</span><strong>{myStats.totalAttempts}</strong></div>
            {myStats.subscoreAverages?.fluencyPronunciation && (
              <div className="mini-stat"><span>Fluency</span><strong>{myStats.subscoreAverages.fluencyPronunciation}</strong></div>
            )}
            <Link to="/metrics" className="mini-stat-link">Full Analytics →</Link>
          </div>
        )}

        {/* Part category cards */}
        <div className="speaking-part-cards">
          {[1, 2, 3].map((part) => {
            const info = PART_INFO[part];
            const partTests = tests.filter((t) => t.speakingTopic?.part === part);
            return (
              <div key={part} className="speaking-part-card" style={{ '--part-color': info.color }}>
                <div className="speaking-part-card-header">
                  <span className="speaking-part-badge">Part {part}</span>
                  <h2>{info.label.replace(`Part ${part} — `, '')}</h2>
                  <p>{info.desc}</p>
                </div>
                <ul className="speaking-part-tips">
                  {info.tips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
                <div className="speaking-part-tests">
                  {partTests.length === 0 && <span className="no-tests-msg">No tests available yet.</span>}
                  {partTests.map((test) => (
                    <button
                      key={test._id}
                      className="speaking-test-btn"
                      onClick={() => startTest(test)}
                      id={`speaking-test-${test._id}`}
                      type="button"
                    >
                      <div>
                        <span className="speaking-topic-label">{test.speakingTopic?.topic}</span>
                        <strong>{test.title}</strong>
                      </div>
                      <ArrowRight size={16} />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Resources section */}
        <section className="speaking-resources-section">
          <div className="speaking-resources-title">
            <BookOpen size={16} />
            <h2>Curated Speaking Resources</h2>
          </div>
          <div className="speaking-resources-grid">
            {SPEAKING_RESOURCES.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`speaking-resource-card ${r.type}`}
                id={`resource-speaking-${i}`}
              >
                <div className="sp-res-icon">
                  {r.type === 'youtube' ? <PlayCircle size={20} /> : <ExternalLink size={18} />}
                </div>
                <div className="sp-res-body">
                  <span className="sp-res-tag">{r.tag}</span>
                  <h4>{r.title}</h4>
                  <span>{r.type === 'youtube' ? r.channel : r.source}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ── PREP ─────────────────────────────────────────────────────────────────────
  if (phase === 'prep') {
    return (
      <div className="practice-page fade-in">
        <div className="speaking-prep-layout">
          {/* Left: timer card */}
          <div className="speaking-prep-left">
            <div className="speaking-prep-card card">
              <span className="badge" style={{ background: partInfo?.color + '22', color: partInfo?.color }}>
                {selected?.speakingTopic ? `Part ${selected.speakingTopic.part}` : 'Speaking'}
              </span>
              <h1 className="heading-md">Preparation Time</h1>

              {/* Countdown ring */}
              <div className="prep-ring-wrap">
                <svg viewBox="0 0 120 120" className="prep-ring-svg">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg-border)" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="50"
                    fill="none"
                    stroke={prepTime <= 15 ? '#dc2626' : partInfo?.color || '#ea580c'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 50}`}
                    strokeDashoffset={`${2 * Math.PI * 50 * (1 - prepTime / 60)}`}
                    transform="rotate(-90 60 60)"
                    style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s' }}
                  />
                  <text x="60" y="63" textAnchor="middle" fill={prepTime <= 15 ? '#dc2626' : (partInfo?.color || '#ea580c')} fontSize="28" fontWeight="900">
                    {prepTime}
                  </text>
                  <text x="60" y="78" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="600">seconds</text>
                </svg>
              </div>

              <p className="text-muted" style={{ textAlign: 'center' }}>
                {prepTime > 15
                  ? 'Read the cue card carefully. Recording starts automatically.'
                  : '⚡ Recording starts soon — get ready!'}
              </p>
              <button className="btn btn-primary btn-lg" onClick={() => setPhase('record')} id="skip-prep-btn" type="button">
                <Send size={16} /> Start Recording Now
              </button>
            </div>
          </div>

          {/* Right: cue card + followups + tips */}
          <div className="speaking-prep-right">
            <section className="cue-card card" style={{ borderLeftColor: partInfo?.color }}>
              <h2><ClipboardCheck size={16} /> Cue Card</h2>
              <pre className="cue-text">{selected?.speakingTopic?.cueCard}</pre>
            </section>

            {selected?.speakingTopic?.followUpQuestions?.length > 0 && (
              <section className="followup-panel card">
                <h2>Follow-up Questions (Part 3)</h2>
                {selected.speakingTopic.followUpQuestions.map((q, i) => (
                  <p key={q}>{i + 1}. {q}</p>
                ))}
              </section>
            )}

            {partInfo && (
              <section className="card speaking-prep-tips">
                <h2>📌 Tips for {partInfo.label.split(' — ')[1]}</h2>
                <ul>
                  {partInfo.tips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── RECORD ───────────────────────────────────────────────────────────────────
  return (
    <div className="practice-page fade-in">
      <header className="speaking-phase-header card" style={{ borderLeftColor: partInfo?.color }}>
        <span className="badge" style={{ background: partInfo?.color + '22', color: partInfo?.color }}>
          {selected?.speakingTopic ? `Part ${selected.speakingTopic.part}` : 'Speaking'}
        </span>
        <h1 className="heading-md">Recording</h1>
        <p className="text-muted">Speak clearly at a natural pace. Aim for <strong>1:30–2:00</strong>.</p>
        {attemptCount > 0 && (
          <span className="badge badge-warning">Attempt {attemptCount + 1}/3</span>
        )}
      </header>

      <div className="speaking-record-layout">
        <div className="speaking-record-main">
          <section className="cue-card card" style={{ borderLeftColor: partInfo?.color }}>
            <pre className="cue-text">{selected?.speakingTopic?.cueCard}</pre>
          </section>

          {submitting ? (
            <div className="processing-card card">
              <div className="spinner" style={{ width: 52, height: 52 }} />
              <div>
                <strong>Submitting your recording…</strong>
                <p className="text-muted">AI is transcribing, scoring fluency, vocabulary, and grammar.</p>
              </div>
            </div>
          ) : (
            <AudioRecorder
              onRecordingComplete={(blob, dur) => {
                setAttemptCount((c) => c + 1);
                handleRecordingComplete(blob, dur);
              }}
              maxDuration={120}
            />
          )}
        </div>

        <div className="speaking-record-sidebar">
          {selected?.speakingTopic?.followUpQuestions?.length > 0 && (
            <section className="followup-panel card">
              <h2>Follow-up Questions</h2>
              {selected.speakingTopic.followUpQuestions.map((q, i) => (
                <p key={q}>{i + 1}. {q}</p>
              ))}
            </section>
          )}

          <div className="speaking-band-guide card">
            <h3>🎯 Band Guide</h3>
            {[
              { band: '8–9', desc: 'Fluent, accurate, rich vocab, complex grammar' },
              { band: '7', desc: 'Mostly fluent, some errors, good range' },
              { band: '6', desc: 'Communicates well, some limitations' },
              { band: '5', desc: 'Noticeable errors, limited vocabulary' },
            ].map((item) => (
              <div key={item.band} className="band-guide-row">
                <span className="band-guide-band">{item.band}</span>
                <span>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
