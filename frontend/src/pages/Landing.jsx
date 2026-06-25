import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  Headphones,
  Mic,
  PenLine,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import heroImage from '../assets/ielts-master-hero.png';
import './Landing.css';

const counters = [
  { value: '8.0+', label: 'target band paths' },
  { value: '42', label: 'exam countries' },
  { value: '4', label: 'IELTS skills' },
  { value: '24/7', label: 'AI tutor' },
];

const skills = [
  {
    icon: PenLine,
    title: 'Writing checker',
    text: 'Task response, coherence, lexical range, grammar, sentence feedback, and a band 9 rewrite.',
    tone: 'writing',
  },
  {
    icon: Mic,
    title: 'Speaking examiner',
    text: 'Cue-card timers, follow-up questions, transcript review, fluency scoring, fillers, and confidence signals.',
    tone: 'speaking',
  },
  {
    icon: BookOpen,
    title: 'Reading trainer',
    text: 'Academic and General practice with TFNG, matching, summaries, highlighting, and timing analytics.',
    tone: 'reading',
  },
  {
    icon: Headphones,
    title: 'Listening lab',
    text: 'Accent-aware practice, answer review, spelling tolerance, audio restrictions, and guided mistake explanations.',
    tone: 'listening',
  },
];

const modules = [
  'Adaptive study planner',
  'Full mock test simulation',
  'Vocabulary builder',
  'Grammar academy',
  'Cue card generator',
  'Writing templates',
  'Progress analytics',
  'Teacher dashboard',
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="container landing-nav">
          <Link to="/" className="landing-brand" aria-label="IELTS Master AI home">
            <span className="landing-brand-mark">
              <Target aria-hidden="true" />
            </span>
            <span>IELTS Master AI</span>
          </Link>

          <nav className="landing-links" aria-label="Landing">
            <a href="#skills">Skills</a>
            <a href="#planner">Planner</a>
            <a href="#analytics">Analytics</a>
          </nav>

          <div className="landing-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Dashboard
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" id="landing-login-btn">Sign in</Link>
                <Link to="/register" className="btn btn-primary" id="landing-register-btn">
                  Start learning
                  <ArrowRight aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <img src={heroImage} alt="" className="hero-image-bg" aria-hidden="true" />
          <div className="hero-overlay" aria-hidden="true" />
          <div className="container hero-content">
            <div className="hero-copy">
              <span className="eyebrow">
                <ShieldCheck aria-hidden="true" />
                Examiner-style IELTS preparation
              </span>
              <h1 className="heading-xl">IELTS Master AI</h1>
              <p className="hero-subtitle">
                Achieve your dream IELTS score with book-free learning, real examiner feedback, daily study plans, mock tests, and band prediction that adapts as you improve.
              </p>
              <div className="hero-buttons">
                <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-lg" id="hero-cta-btn">
                  Start learning
                  <ArrowRight aria-hidden="true" />
                </Link>
                <Link to={user ? '/mock-test' : '/login'} className="btn btn-secondary btn-lg">
                  <ClipboardCheck aria-hidden="true" />
                  Take free mock test
                </Link>
                <button className="btn btn-ghost btn-lg" type="button">
                  <Play aria-hidden="true" />
                  Watch demo
                </button>
              </div>
            </div>

            <div className="hero-live-panel" aria-label="Live IELTS counters">
              {counters.map((item) => (
                <div className="live-stat" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section credibility-strip" aria-label="Platform quality">
          <div className="container strip-grid">
            {[
              { icon: Sparkles, title: 'Human feedback tone', text: 'Encouraging, precise, and easy to act on.' },
              { icon: Timer, title: 'Exam conditions', text: 'Timers, playback rules, and autosave-ready layouts.' },
              { icon: Globe2, title: 'Global IELTS context', text: 'Academic, General, and accent-aware practice.' },
              { icon: BarChart3, title: 'Progress intelligence', text: 'Weakness reports and band movement by skill.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <article className="strip-item" key={item.title}>
                  <Icon aria-hidden="true" />
                  <div>
                    <h2>{item.title}</h2>
                    <p>{item.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="landing-section" id="skills">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">Complete IELTS studio</span>
              <h2 className="heading-lg">Every skill has its own examiner-grade workflow.</h2>
            </div>
            <div className="skill-grid">
              {skills.map((skill) => {
                const Icon = skill.icon;
                return (
                  <article className={`skill-card ${skill.tone}`} key={skill.title}>
                    <div className="skill-icon">
                      <Icon aria-hidden="true" />
                    </div>
                    <h3>{skill.title}</h3>
                    <p>{skill.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="landing-section planner-band" id="planner">
          <div className="container planner-layout">
            <div>
              <span className="eyebrow">
                <CalendarClock aria-hidden="true" />
                AI study planner
              </span>
              <h2 className="heading-lg">A daily roadmap that changes with your mistakes.</h2>
              <p className="text-muted">
                Tell the platform your current band, target band, exam date, available time, and weakest skills. It turns that into a daily plan with practice, revision, mock tests, and recovery days.
              </p>
              <div className="planner-actions">
                <Link to={user ? '/planner' : '/register'} className="btn btn-primary">
                  Generate roadmap
                  <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="roadmap-preview" aria-label="Roadmap preview">
              {[
                ['Today', 'Writing Task 2 argument structure', '45 min'],
                ['Tomorrow', 'Listening section 3 with Australian accent', '35 min'],
                ['Friday', 'Speaking cue card and fillers review', '30 min'],
                ['Sunday', 'Full mock test and weakness report', '2h 45m'],
              ].map(([day, task, time]) => (
                <div className="roadmap-row" key={day}>
                  <span>{day}</span>
                  <strong>{task}</strong>
                  <em>{time}</em>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-section" id="analytics">
          <div className="container analytics-preview">
            <div className="section-heading">
              <span className="eyebrow">Premium learning OS</span>
              <h2 className="heading-lg">Built for the weeks before exam day.</h2>
            </div>
            <div className="module-grid">
              {modules.map((module, index) => (
                <div className="module-pill" key={module}>
                  <CheckCircle2 aria-hidden="true" />
                  <span>{module}</span>
                  <small>{String(index + 1).padStart(2, '0')}</small>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-cta">
          <div className="container landing-cta-inner">
            <h2 className="heading-lg">Start with a plan. Finish with confidence.</h2>
            <p>IELTS Master AI combines thoughtful teaching flows, fast feedback, and calm analytics for serious test preparation.</p>
            <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-lg" id="cta-bottom-btn">
              Open your study studio
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="container footer-inner">
          <span>IELTS Master AI</span>
          <span>Independent IELTS preparation platform.</span>
        </div>
      </footer>
    </div>
  );
}
