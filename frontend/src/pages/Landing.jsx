import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

const FEATURES = [
  { icon: '✍️', skill: 'writing', title: 'Writing Evaluation', desc: 'AI-powered GPT-4o feedback on Task 1 & Task 2. Parallel grammar checking via LanguageTool. Get results in under 10 seconds.' },
  { icon: '🎤', skill: 'speaking', title: 'Speaking Analysis', desc: 'Record your response. Whisper AI transcribes it, detects hesitations and pauses, then scores fluency, coherence, and vocabulary.' },
  { icon: '📖', skill: 'reading', title: 'Reading Practice', desc: 'Academic and General Training passages with MCQ, True/False/Not Given, and short-answer questions. Timed and scored.' },
  { icon: '🎧', skill: 'listening', title: 'Listening Tests', desc: 'Fill-blank and MCQ answers. Levenshtein spelling correction distinguishes wrong answers from typos in your score analysis.' },
];

const BANDS = [
  { score: '9.0', label: 'Expert User', color: '#10b981' },
  { score: '7.5', label: 'Good User', color: '#22d3ee' },
  { score: '6.5', label: 'Competent', color: '#f59e0b' },
  { score: '5.5', label: 'Modest', color: '#f97316' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing">
      {/* Nav */}
      <header className="landing-header">
        <div className="container flex-between">
          <div className="flex gap-1" style={{ alignItems: 'center' }}>
            <span style={{ fontSize: '1.6rem' }}>🎓</span>
            <span className="logo-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem' }}>
              IELTS<span style={{ color: 'var(--primary-light)' }}>Pro</span>
            </span>
          </div>
          <div className="flex gap-2">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">Go to Dashboard →</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary" id="landing-login-btn">Sign In</Link>
                <Link to="/register" className="btn btn-primary" id="landing-register-btn">Get Started Free</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container text-center" style={{ position: 'relative', zIndex: 1 }}>
          <div className="badge badge-success" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
            🚀 AI-Powered IELTS Preparation
          </div>
          <h1 className="heading-xl" style={{ marginBottom: '1.5rem' }}>
            Ace Your IELTS with<br />
            <span className="text-gradient">Intelligent Feedback</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto 2.5rem', lineHeight: '1.8' }}>
            Practice all four IELTS skills. Get instant, examiner-level feedback powered by GPT-4o and Whisper AI. Track your band score progress in real time.
          </p>
          <div className="flex-center gap-2" style={{ flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary btn-lg" id="hero-cta-btn">
              Start Practicing Free →
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Sign In
            </Link>
          </div>

          {/* Band pills */}
          <div className="hero-bands">
            {BANDS.map((b) => (
              <div key={b.score} className="band-pill" style={{ borderColor: b.color }}>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: b.color }}>{b.score}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2 className="heading-lg text-center" style={{ marginBottom: '3rem' }}>
            Everything You Need to <span className="text-gradient">Achieve Your Target Band</span>
          </h2>
          <div className="grid-2" style={{ gap: '2rem' }}>
            {FEATURES.map((f) => (
              <div key={f.title} className={`feature-card card badge-${f.skill}`}>
                <div className="feature-icon">{f.icon}</div>
                <div>
                  <h3 className="heading-sm" style={{ marginBottom: '0.5rem' }}>{f.title}</h3>
                  <p className="text-muted">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container text-center">
          <h2 className="heading-lg" style={{ marginBottom: '1rem' }}>Ready to Reach Band 7+?</h2>
          <p className="text-muted" style={{ marginBottom: '2rem', fontSize: '1rem' }}>
            Join thousands of IELTS candidates using AI-powered feedback to accelerate their preparation.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg" id="cta-bottom-btn">Create Free Account →</Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>© 2025 IELTSPro. AI-assisted practice platform.</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Not affiliated with British Council or IDP.</span>
        </div>
      </footer>
    </div>
  );
}
