import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  Headphones,
  Mic,
  PenLine,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import './LearningModules.css';

const sections = [
  { key: 'listening', icon: Headphones, title: 'Listening', duration: '30 min', questions: '40 questions', detail: 'Single playback with answer transfer review.' },
  { key: 'reading', icon: BookOpen, title: 'Reading', duration: '60 min', questions: '40 questions', detail: 'Academic passage set with exact timer.' },
  { key: 'writing', icon: PenLine, title: 'Writing', duration: '60 min', questions: 'Task 1 + Task 2', detail: 'Autosave draft and examiner-style scoring.' },
  { key: 'speaking', icon: Mic, title: 'Speaking', duration: '11-14 min', questions: '3 parts', detail: 'Cue card, follow-ups, transcript, and fluency analytics.' },
];

export default function MockTest() {
  const [selected, setSelected] = useState('listening');
  const active = sections.find((section) => section.key === selected);
  const ActiveIcon = active.icon;

  return (
    <div className="module-page fade-in">
      <header className="module-hero">
        <div>
          <span className="eyebrow">
            <ClipboardCheck aria-hidden="true" />
            Full mock test system
          </span>
          <h1 className="heading-lg">Simulate the IELTS exam without surprises.</h1>
          <p className="text-muted">
            Practice with exact section order, timers, autosave-ready answer sheets, band estimation, skill breakdowns, time management reports, and recommendations after the test.
          </p>
        </div>
        <div className="module-hero-stat">
          <Clock3 aria-hidden="true" />
          <strong>2h45m</strong>
          <span>full test window</span>
        </div>
      </header>

      <section className="mock-grid">
        <div className="mock-sections">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                className={`mock-section-card ${selected === section.key ? 'active' : ''}`}
                key={section.key}
                type="button"
                onClick={() => setSelected(section.key)}
              >
                <Icon aria-hidden="true" />
                <span>{section.title}</span>
                <strong>{section.duration}</strong>
              </button>
            );
          })}
        </div>

        <article className="mock-console card">
          <div className="mock-console-head">
            <ActiveIcon aria-hidden="true" />
            <div>
              <h2>{active.title}</h2>
              <p>{active.questions}</p>
            </div>
            <span>{active.duration}</span>
          </div>
          <p className="mock-detail">{active.detail}</p>
          <div className="mock-timer">
            <Timer aria-hidden="true" />
            <strong>00:30:00</strong>
            <span>section timer</span>
          </div>
          <div className="mock-checks">
            {[
              'Exact IELTS layout',
              'Auto save enabled',
              'Band prediction after completion',
              'Weakness and time management report',
            ].map((item) => (
              <div key={item}>
                <CheckCircle2 aria-hidden="true" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" type="button">
            Start {active.title.toLowerCase()} section
            <ArrowRight aria-hidden="true" />
          </button>
        </article>
      </section>

      <section className="analytics-cards">
        {[
          { icon: ShieldCheck, title: 'Exam integrity', text: 'Playback restrictions and section timers match real conditions.' },
          { icon: ClipboardCheck, title: 'Detailed analytics', text: 'Accuracy, time spent, weak question types, and score estimates.' },
          { icon: PenLine, title: 'Certificate-ready report', text: 'A polished performance summary for every completed mock test.' },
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
