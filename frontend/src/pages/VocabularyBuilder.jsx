import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Headphones, Sparkles, Star, Timer } from 'lucide-react';
import './LearningModules.css';

const cards = [
  {
    word: 'substantial',
    band: 'Band 7',
    meaning: 'large enough to be important',
    context: 'A substantial proportion of commuters now prefer flexible working hours.',
    upgrade: 'Use instead of "big" when discussing data or trends.',
  },
  {
    word: 'mitigate',
    band: 'Band 8',
    meaning: 'make a problem less severe',
    context: 'Governments can mitigate traffic congestion by improving public transport.',
    upgrade: 'Useful for problem-solution essays.',
  },
  {
    word: 'counterproductive',
    band: 'Band 8',
    meaning: 'having the opposite of the intended effect',
    context: 'Excessive homework can be counterproductive when students lose motivation.',
    upgrade: 'Strong adjective for balanced argument paragraphs.',
  },
  {
    word: 'nuanced',
    band: 'Band 9',
    meaning: 'showing small but important differences',
    context: 'A nuanced approach is needed when comparing online and classroom education.',
    upgrade: 'Signals mature, precise thinking in Task 2.',
  },
];

export default function VocabularyBuilder() {
  const [index, setIndex] = useState(0);
  const [mastered, setMastered] = useState([]);
  const current = cards[index];

  const dueToday = useMemo(() => cards.filter((card) => !mastered.includes(card.word)).length, [mastered]);

  const move = (direction) => {
    setIndex((value) => (value + direction + cards.length) % cards.length);
  };

  const markMastered = () => {
    setMastered((items) => items.includes(current.word) ? items : [...items, current.word]);
  };

  return (
    <div className="module-page fade-in">
      <header className="module-hero">
        <div>
          <span className="eyebrow">
            <Sparkles aria-hidden="true" />
            Vocabulary builder
          </span>
          <h1 className="heading-lg">Upgrade words with IELTS context.</h1>
          <p className="text-muted">
            Learn band 7, band 8, and band 9 vocabulary through flashcards, example sentences, pronunciation practice, quizzes, and spaced repetition.
          </p>
        </div>
        <div className="module-hero-stat">
          <Timer aria-hidden="true" />
          <strong>{dueToday}</strong>
          <span>due today</span>
        </div>
      </header>

      <section className="vocab-layout">
        <div className="flashcard card">
          <div className="flashcard-top">
            <span className="badge badge-success">{current.band}</span>
            <button className="btn btn-secondary btn-icon" type="button" aria-label="Play pronunciation">
              <Headphones aria-hidden="true" />
            </button>
          </div>
          <h2>{current.word}</h2>
          <p className="definition">{current.meaning}</p>
          <blockquote>{current.context}</blockquote>
          <div className="upgrade-note">
            <Star aria-hidden="true" />
            <span>{current.upgrade}</span>
          </div>
          <div className="flashcard-actions">
            <button className="btn btn-secondary" type="button" onClick={() => move(-1)}>
              <ArrowLeft aria-hidden="true" />
              Previous
            </button>
            <button className="btn btn-primary" type="button" onClick={markMastered}>
              <CheckCircle2 aria-hidden="true" />
              Mark mastered
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => move(1)}>
              Next
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <aside className="vocab-side">
          <article className="card vocab-stat">
            <strong>{mastered.length}/{cards.length}</strong>
            <span>mastered</span>
          </article>
          <article className="card vocab-quiz">
            <h2>Quick quiz</h2>
            <p>Choose the best upgrade for "reduce a problem".</p>
            <button className="quiz-option" type="button">mitigate</button>
            <button className="quiz-option" type="button">substantial</button>
            <button className="quiz-option" type="button">nuanced</button>
          </article>
          <article className="card vocab-schedule">
            <h2>Revision schedule</h2>
            {['Today', 'Tomorrow', 'In 4 days'].map((item, itemIndex) => (
              <div key={item}>
                <span>{item}</span>
                <strong>{Math.max(dueToday - itemIndex, 1)} words</strong>
              </div>
            ))}
          </article>
        </aside>
      </section>
    </div>
  );
}
