import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Mic,
  PenLine,
  RefreshCw,
  Target,
  Timer,
} from 'lucide-react';
import './LearningModules.css';

const skillOptions = [
  { key: 'writing', label: 'Writing', icon: PenLine },
  { key: 'speaking', label: 'Speaking', icon: Mic },
  { key: 'reading', label: 'Reading', icon: BookOpen },
  { key: 'listening', label: 'Listening', icon: Headphones },
];

export default function StudyPlanner() {
  const [form, setForm] = useState({
    targetBand: '8.0',
    currentBand: '6.5',
    examDate: '2026-08-15',
    dailyMinutes: '60',
    weakestSkills: ['writing', 'speaking'],
  });

  const toggleSkill = (skill) => {
    setForm((current) => {
      const exists = current.weakestSkills.includes(skill);
      return {
        ...current,
        weakestSkills: exists
          ? current.weakestSkills.filter((item) => item !== skill)
          : [...current.weakestSkills, skill],
      };
    });
  };

  const daysLeft = useMemo(() => {
    const today = new Date();
    const exam = new Date(form.examDate);
    const diff = Math.ceil((exam - today) / (1000 * 60 * 60 * 24));
    return Math.max(diff, 1);
  }, [form.examDate]);

  const roadmap = useMemo(() => {
    const minutes = Number(form.dailyMinutes);
    const weakFocus = form.weakestSkills.length ? form.weakestSkills : ['writing'];
    return [
      {
        phase: 'Foundation repair',
        time: `Days 1-${Math.min(10, daysLeft)}`,
        items: [
          `Spend ${Math.round(minutes * 0.45)} minutes on ${weakFocus[0]} drills.`,
          'Build a mistake log with one correction note per exercise.',
          'Review band descriptors before each writing or speaking attempt.',
        ],
      },
      {
        phase: 'Timed skill cycles',
        time: `Next ${Math.min(21, Math.max(daysLeft - 10, 7))} days`,
        items: [
          'Alternate reading and listening under timed conditions.',
          'Submit two writing tasks each week for examiner-style scoring.',
          'Record three speaking answers and compare fluency patterns.',
        ],
      },
      {
        phase: 'Exam simulation',
        time: 'Final 2 weeks',
        items: [
          'Complete one full mock test every 5 days.',
          'Use analytics to reduce repeated errors, not to add new topics.',
          'Keep the final 48 hours light: review templates and sleep schedule.',
        ],
      },
    ];
  }, [daysLeft, form.dailyMinutes, form.weakestSkills]);

  return (
    <div className="module-page fade-in">
      <header className="module-hero">
        <div>
          <span className="eyebrow">
            <CalendarClock aria-hidden="true" />
            AI study planner
          </span>
          <h1 className="heading-lg">Generate a personal IELTS roadmap.</h1>
          <p className="text-muted">
            Set your goal, exam date, study time, and weakest skills. The plan below adapts the weekly load and keeps mock tests close enough to build confidence without burning you out.
          </p>
        </div>
        <div className="module-hero-stat">
          <Target aria-hidden="true" />
          <strong>{daysLeft}</strong>
          <span>days to exam</span>
        </div>
      </header>

      <section className="planner-shell">
        <form className="planner-form card">
          <div className="form-grid">
            <label className="form-group">
              <span className="label">Target band</span>
              <select className="input" value={form.targetBand} onChange={(event) => setForm({ ...form, targetBand: event.target.value })}>
                {['6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'].map((band) => <option key={band}>{band}</option>)}
              </select>
            </label>
            <label className="form-group">
              <span className="label">Current band</span>
              <select className="input" value={form.currentBand} onChange={(event) => setForm({ ...form, currentBand: event.target.value })}>
                {['4.5', '5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0'].map((band) => <option key={band}>{band}</option>)}
              </select>
            </label>
            <label className="form-group">
              <span className="label">Exam date</span>
              <input className="input" type="date" value={form.examDate} onChange={(event) => setForm({ ...form, examDate: event.target.value })} />
            </label>
            <label className="form-group">
              <span className="label">Daily time</span>
              <select className="input" value={form.dailyMinutes} onChange={(event) => setForm({ ...form, dailyMinutes: event.target.value })}>
                {['30', '45', '60', '90', '120'].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
              </select>
            </label>
          </div>

          <div className="skill-toggle-group" aria-label="Weakest skills">
            {skillOptions.map((skill) => {
              const Icon = skill.icon;
              const active = form.weakestSkills.includes(skill.key);
              return (
                <button
                  className={`skill-toggle ${active ? 'active' : ''}`}
                  key={skill.key}
                  type="button"
                  onClick={() => toggleSkill(skill.key)}
                >
                  <Icon aria-hidden="true" />
                  {skill.label}
                </button>
              );
            })}
          </div>

          <button className="btn btn-primary" type="button">
            <RefreshCw aria-hidden="true" />
            Refresh roadmap
          </button>
        </form>

        <div className="roadmap-shell">
          {roadmap.map((phase, index) => (
            <article className="roadmap-card card" key={phase.phase}>
              <div className="roadmap-card-head">
                <span>{index + 1}</span>
                <div>
                  <h2>{phase.phase}</h2>
                  <p>{phase.time}</p>
                </div>
              </div>
              <ul>
                {phase.items.map((item) => (
                  <li key={item}>
                    <CheckCircle2 aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="agenda-grid">
        {[
          { icon: PenLine, title: 'Today', text: 'Write one Task 2 introduction, two body paragraph topic sentences, and one conclusion.' },
          { icon: Timer, title: 'Revision', text: 'Review 12 vocabulary upgrades from previous writing feedback.' },
          { icon: ClipboardCheck, title: 'Mock schedule', text: 'Book a full IELTS simulation every fifth day once the final phase begins.' },
          { icon: ArrowRight, title: 'Auto update', text: 'When a score drops or a mistake repeats twice, the next week shifts toward that weakness.' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article className="agenda-card card" key={item.title}>
              <Icon aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
