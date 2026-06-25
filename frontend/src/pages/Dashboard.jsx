import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Headphones,
  Lightbulb,
  Mic,
  PenLine,
  Target,
  Timer,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import BandGauge from '../components/BandGauge';
import ProgressChart from '../components/ProgressChart';
import './Dashboard.css';

const SKILLS = [
  { key: 'reading', label: 'Reading', icon: BookOpen, path: '/practice/reading' },
  { key: 'listening', label: 'Listening', icon: Headphones, path: '/practice/listening' },
  { key: 'writing', label: 'Writing', icon: PenLine, path: '/practice/writing' },
  { key: 'speaking', label: 'Speaking', icon: Mic, path: '/practice/speaking' },
];

const DEMO_DASHBOARD = {
  user: {
    overallBand: 7.2,
    bandScores: {
      reading: { score: 7.5, count: 8 },
      listening: { score: 7.0, count: 6 },
      writing: { score: 6.5, count: 5 },
      speaking: { score: 7.0, count: 4 },
    },
  },
  scoreHistory: {
    reading: [
      { date: '2026-06-01', score: 6.5 },
      { date: '2026-06-09', score: 7.0 },
      { date: '2026-06-18', score: 7.5 },
    ],
    listening: [
      { date: '2026-06-03', score: 6.0 },
      { date: '2026-06-12', score: 6.5 },
      { date: '2026-06-21', score: 7.0 },
    ],
    writing: [
      { date: '2026-06-05', score: 6.0 },
      { date: '2026-06-14', score: 6.5 },
      { date: '2026-06-23', score: 6.5 },
    ],
    speaking: [
      { date: '2026-06-07', score: 6.5 },
      { date: '2026-06-16', score: 7.0 },
      { date: '2026-06-24', score: 7.0 },
    ],
  },
  recentSubmissions: [],
};

const mistakes = [
  'Task 2 conclusions are accurate but too short.',
  'Listening section 3: names and plural nouns need review.',
  'Speaking answers lose fluency after the first 50 seconds.',
];

const weeklyTargets = [
  { label: 'Writing Task 2', value: 72 },
  { label: 'Listening accuracy', value: 81 },
  { label: 'Speaking fluency', value: 68 },
  { label: 'Reading timing', value: 76 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/dashboard')
      .then((res) => setData(res.data))
      .catch(() => setData(DEMO_DASHBOARD))
      .finally(() => setLoading(false));
  }, []);

  const activeData = data || DEMO_DASHBOARD;
  const student = activeData.user || {};
  const targetBand = Number(user?.targetBand || 8);
  const overallBand = student.overallBand || DEMO_DASHBOARD.user.overallBand;
  const bandScores = student.bandScores || DEMO_DASHBOARD.user.bandScores;
  const weakestSkill = useMemo(() => {
    return SKILLS.reduce((lowest, skill) => {
      const score = bandScores[skill.key]?.score || 0;
      return score < lowest.score ? { label: skill.label, score } : lowest;
    }, { label: 'Writing', score: 9 });
  }, [bandScores]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner" style={{ width: 44, height: 44 }} />
      </div>
    );
  }

  const firstName = user?.name?.split(' ')[0] || 'there';
  const progressToTarget = Math.min(Math.round((overallBand / targetBand) * 100), 100);

  return (
    <div className="dashboard fade-in">
      <header className="dashboard-hero">
        <div>
          <span className="eyebrow">
            <Target aria-hidden="true" />
            Today in your IELTS studio
          </span>
          <h1 className="heading-lg">Welcome back, {firstName}.</h1>
          <p className="text-muted">
            Your predicted band is {overallBand.toFixed(1)}. The fastest path to Band {targetBand.toFixed(1)} is focused writing work, timed listening, and one full mock test this week.
          </p>
        </div>
        <div className="dashboard-actions">
          <Link to="/planner" className="btn btn-secondary">
            <CalendarClock aria-hidden="true" />
            Study plan
          </Link>
          <Link to="/mock-test" className="btn btn-primary">
            <ClipboardCheck aria-hidden="true" />
            Start mock test
          </Link>
        </div>
      </header>

      <section className="overview-grid" aria-label="Study overview">
        {[
          { icon: CheckCircle2, label: "Today's goal", value: '45 min', text: 'Task 2 plus vocabulary review' },
          { icon: Flame, label: 'Study streak', value: '12 days', text: 'Consistency is above your weekly target' },
          { icon: BarChart3, label: 'Band prediction', value: overallBand.toFixed(1), text: `${progressToTarget}% of Band ${targetBand.toFixed(1)}` },
          { icon: Lightbulb, label: 'Weakest skill', value: weakestSkill.label, text: `Current estimate ${weakestSkill.score.toFixed(1)}` },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article className="overview-card card" key={item.label}>
              <Icon aria-hidden="true" />
              <span>{item.label}</span>
              <strong>{item.value}</strong>
              <p>{item.text}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-section">
        <div className="section-title-row">
          <div>
            <span className="section-kicker">Band scores</span>
            <h2>Exam readiness by skill</h2>
          </div>
          <Link to="/mock-test" className="text-link">
            Run a full simulation
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="gauges-grid">
          <div className="overall-panel card">
            <BandGauge skill="overall" score={overallBand} label="Overall" />
            <div className="target-progress">
              <div className="flex-between">
                <span>Target Band {targetBand.toFixed(1)}</span>
                <strong>{progressToTarget}%</strong>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${progressToTarget}%` }} />
              </div>
            </div>
          </div>
          {SKILLS.map((skill) => (
            <BandGauge
              key={skill.key}
              skill={skill.key}
              score={bandScores[skill.key]?.score || 0}
              count={bandScores[skill.key]?.count || 0}
            />
          ))}
        </div>
      </section>

      <section className="dashboard-grid-large">
        <div className="dashboard-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">Progress analytics</span>
              <h2>Score history</h2>
            </div>
          </div>
          <div className="chart-panel card">
            <ProgressChart scoreHistory={activeData.scoreHistory || DEMO_DASHBOARD.scoreHistory} />
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">Weekly targets</span>
              <h2>Focus distribution</h2>
            </div>
          </div>
          <div className="weekly-panel card">
            {weeklyTargets.map((target) => (
              <div className="target-row" key={target.label}>
                <div className="flex-between">
                  <span>{target.label}</span>
                  <strong>{target.value}%</strong>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${target.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-title-row">
          <div>
            <span className="section-kicker">Continue learning</span>
            <h2>Recommended next actions</h2>
          </div>
        </div>
        <div className="module-action-grid">
          {[
            { icon: PenLine, title: 'Improve Task 2 coherence', text: 'Practice one agree-disagree essay with paragraph-level feedback.', to: '/practice/writing' },
            { icon: Headphones, title: 'Repair listening misses', text: 'Train plural nouns, names, and section 3 distractors.', to: '/practice/listening' },
            { icon: Mic, title: 'Run a cue-card rehearsal', text: 'Record a two-minute answer and review fillers.', to: '/practice/speaking' },
            { icon: BookOpen, title: 'Read under time pressure', text: 'Complete one heading-matching passage.', to: '/practice/reading' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link className="module-action card" key={item.title} to={item.to}>
                <Icon aria-hidden="true" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
                <ArrowRight aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-grid-large">
        <div className="dashboard-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">Recent mistakes</span>
              <h2>Review queue</h2>
            </div>
          </div>
          <div className="review-panel card">
            {mistakes.map((mistake, index) => (
              <div className="mistake-row" key={mistake}>
                <span>{index + 1}</span>
                <p>{mistake}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">Study calendar</span>
              <h2>This week</h2>
            </div>
          </div>
          <div className="calendar-strip card">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => (
              <div className={`calendar-day ${index === 3 ? 'active' : ''}`} key={day}>
                <span>{day}</span>
                <strong>{index + 22}</strong>
                <em>{index === 3 ? 'Today' : index === 6 ? 'Mock' : 'Plan'}</em>
              </div>
            ))}
          </div>
        </div>
      </section>

      {activeData.recentSubmissions?.length > 0 && (
        <section className="dashboard-section">
          <div className="section-title-row">
            <div>
              <span className="section-kicker">Recent practice</span>
              <h2>Latest submissions</h2>
            </div>
          </div>
          <div className="submissions-list">
            {activeData.recentSubmissions.map((submission) => (
              <Link key={submission._id} to={`/results/${submission._id}`} className="submission-row card">
                <span className={`badge badge-${submission.skill}`}>{submission.skill}</span>
                <span className="sub-title">{submission.test?.title || 'Practice Test'}</span>
                <strong>{submission.bandScore?.toFixed(1) || '--'}</strong>
                <span>{new Date(submission.createdAt).toLocaleDateString()}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="dashboard-section">
        <div className="section-title-row">
          <div>
            <span className="section-kicker">Premium modules</span>
            <h2>IELTS learning system</h2>
          </div>
        </div>
        <div className="system-grid">
          {[
            { icon: CalendarClock, title: 'AI Study Planner', to: '/planner' },
            { icon: ClipboardCheck, title: 'Mock Test System', to: '/mock-test' },
            { icon: BarChart3, title: 'Analytics', to: '/dashboard' },
            { icon: Timer, title: 'Vocabulary Builder', to: '/vocabulary' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link className="system-card" key={item.title} to={item.to}>
                <Icon aria-hidden="true" />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
