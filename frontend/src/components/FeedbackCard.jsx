import { AlertTriangle, BookOpen, CheckCircle2, ExternalLink, MessageSquareText, Mic, PlayCircle, Sparkles, Zap } from 'lucide-react';
import './FeedbackCard.css';

const SUBSCORE_LABELS = {
  taskAchievement: 'Task Achievement',
  coherenceCohesion: 'Coherence & Cohesion',
  lexicalResource: 'Lexical Resource',
  grammaticalRange: 'Grammatical Range',
  fluencyPronunciation: 'Fluency & Pronunciation',
};

const SCORE_COLOR = (score) => {
  if (score >= 7) return 'var(--emerald)';
  if (score >= 5.5) return 'var(--warning)';
  return 'var(--danger)';
};

const SCORE_BG = (score) => {
  if (score >= 7) return 'rgba(7,150,109,0.10)';
  if (score >= 5.5) return 'rgba(245,158,11,0.10)';
  return 'rgba(220,38,38,0.10)';
};

function BandRing({ score, label, color }) {
  const pct = ((score || 0) / 9) * 100;
  const r = 36;
  const circ = 2 * Math.PI * r;
  return (
    <div className="band-ring-wrap">
      <svg viewBox="0 0 88 88" className="band-ring-svg">
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--bg-border)" strokeWidth="7" />
        <circle
          cx="44" cy="44" r={r}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          transform="rotate(-90 44 44)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="44" y="48" textAnchor="middle" fill={color} fontSize="15" fontWeight="900">
          {score?.toFixed(1) || '--'}
        </text>
      </svg>
      <span className="band-ring-label">{label}</span>
    </div>
  );
}

function WpmGauge({ wpm }) {
  const ideal = wpm >= 110 && wpm <= 160;
  const slow = wpm < 90;
  const fast = wpm > 180;
  const color = ideal ? 'var(--emerald)' : slow || fast ? 'var(--danger)' : 'var(--warning)';
  const pct = Math.min(Math.max(((wpm - 60) / (200 - 60)) * 100, 0), 100);
  return (
    <div className="wpm-gauge">
      <div className="wpm-gauge-header">
        <Zap size={14} style={{ color }} />
        <span>Words per minute: <strong style={{ color }}>{wpm}</strong></span>
        <span className="wpm-status" style={{ color }}>
          {ideal ? '✓ Ideal pace' : slow ? '↑ Too slow' : fast ? '↓ Too fast' : 'Slightly fast'}
        </span>
      </div>
      <div className="wpm-track">
        <div className="wpm-ideal-zone" />
        <div className="wpm-bar" style={{ width: `${pct}%`, background: color }} />
        <div className="wpm-labels">
          <span>60</span><span>90</span><span style={{ color: 'var(--emerald)' }}>110–160 ideal</span><span>180</span><span>200+</span>
        </div>
      </div>
    </div>
  );
}

export default function FeedbackCard({ submission }) {
  if (!submission) return null;

  const {
    skill,
    bandScore,
    subscores,
    overallFeedback,
    strongPoints,
    improvements,
    grammarErrors,
    vocabularySuggestions,
    correctCount,
    incorrectCount,
    spellingErrors,
    transcript,
    pauses,
    wordCount,
    breakdown,
  } = submission;

  const subScoreItems = subscores
    ? Object.entries(subscores).filter(([, value]) => value != null)
    : [];

  const fluencyMetrics = breakdown?.fluencyMetrics;
  const sampleAnswer = breakdown?.sampleBand7Answer;
  const pronunciationTips = breakdown?.pronunciationTips;
  const grammarPatterns = breakdown?.grammarPatterns;

  return (
    <div className="feedback-stack">
      {/* ── Overall band score ────────────────────── */}
      <section className="feedback-score card">
        <div className="feedback-score-left">
          <span className="section-kicker">Overall Band Score</span>
          <strong className="feedback-score-num" style={{ color: SCORE_COLOR(bandScore) }}>
            {bandScore?.toFixed(1) || '--'}
          </strong>
          <span className="feedback-score-desc">
            {bandScore >= 8 ? 'Expert user' :
             bandScore >= 7 ? 'Good user' :
             bandScore >= 6 ? 'Competent user' :
             bandScore >= 5 ? 'Modest user' : 'Limited user'}
          </span>
        </div>
        <div className="feedback-score-right">
          <span className={`badge badge-${skill}`}>
            {skill === 'speaking' && <Mic size={12} />}
            {skill?.toUpperCase()}
          </span>
          {fluencyMetrics && (
            <div className="fluency-grade-badge" style={{ background: SCORE_BG(bandScore), color: SCORE_COLOR(bandScore) }}>
              {fluencyMetrics.fluencyGrade} fluency
            </div>
          )}
        </div>
      </section>

      {/* ── Sub-score rings (speaking/writing) ───── */}
      {subScoreItems.length > 0 && (
        <section className="card feedback-section">
          <h2>Score Breakdown</h2>
          <div className="feedback-rings-row">
            {subScoreItems.map(([key, value]) => (
              <BandRing
                key={key}
                score={value}
                label={SUBSCORE_LABELS[key] || key}
                color={SCORE_COLOR(value)}
              />
            ))}
          </div>
          {/* Bar chart version too */}
          <div className="subscore-bars">
            {subScoreItems.map(([key, value]) => (
              <div key={key} className="subscore-bar-row">
                <span>{SUBSCORE_LABELS[key] || key}</span>
                <div className="subscore-track">
                  <div
                    className="subscore-fill"
                    style={{ width: `${(value / 9) * 100}%`, background: SCORE_COLOR(value) }}
                  />
                </div>
                <strong style={{ color: SCORE_COLOR(value) }}>{value?.toFixed(1)}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Fluency metrics (speaking only) ──────── */}
      {fluencyMetrics && (
        <section className="card feedback-section">
          <h2><Zap size={16} /> Fluency Analysis</h2>
          <div className="fluency-stats-grid">
            {[
              { label: 'Words / min', value: fluencyMetrics.wordsPerMinute, ideal: '110–160' },
              { label: 'Total words', value: fluencyMetrics.wordCount },
              { label: 'Duration', value: `${fluencyMetrics.duration}s` },
              { label: 'Pauses (≥2s)', value: fluencyMetrics.pauseCount },
              { label: 'Long pauses', value: fluencyMetrics.significantPauses },
              { label: 'Filler words', value: fluencyMetrics.fillerCount || 0 },
            ].map((item) => (
              <div key={item.label} className="fluency-stat-card">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                {item.ideal && <small>Ideal: {item.ideal}</small>}
              </div>
            ))}
          </div>

          {fluencyMetrics.wordsPerMinute > 0 && (
            <WpmGauge wpm={fluencyMetrics.wordsPerMinute} />
          )}

          {fluencyMetrics.fillerWords?.length > 0 && (
            <div className="filler-words-panel">
              <strong>Filler words detected:</strong>
              <div className="filler-tags">
                {fluencyMetrics.fillerWords.map((f) => (
                  <span key={f.word} className="filler-tag">
                    "{f.word}" <em>×{f.count}</em>
                  </span>
                ))}
              </div>
              <p className="filler-tip">Replace fillers with structured pauses or discourse markers like "Well…", "That's a great question…"</p>
            </div>
          )}
        </section>
      )}

      {/* ── Answer analysis (reading/listening) ──── */}
      {typeof correctCount === 'number' && (
        <section className="card feedback-section">
          <h2>Answer Analysis</h2>
          <div className="feedback-stat-grid">
            {[
              { label: 'Correct', value: correctCount, color: 'var(--emerald)' },
              { label: 'Incorrect', value: incorrectCount, color: 'var(--danger)' },
              { label: 'Spelling', value: spellingErrors || 0, color: 'var(--warning)' },
            ].map((item) => (
              <div key={item.label} className="feedback-stat-item">
                <strong style={{ color: item.color }}>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
            <div className="feedback-stat-item">
              <strong style={{ color: 'var(--primary)' }}>
                {correctCount + (incorrectCount || 0) > 0
                  ? `${Math.round((correctCount / (correctCount + (incorrectCount || 0))) * 100)}%`
                  : '--'}
              </strong>
              <span>Accuracy</span>
            </div>
          </div>
        </section>
      )}

      {/* ── Examiner feedback ────────────────────── */}
      {overallFeedback && (
        <section className="card feedback-section">
          <h2><MessageSquareText size={16} /> Examiner Feedback</h2>
          <p className="feedback-overall-text">{overallFeedback}</p>
          {wordCount && <span className="feedback-note">Word count: {wordCount}</span>}
        </section>
      )}

      {/* ── Strengths + Improvements ─────────────── */}
      <div className="feedback-two-col">
        {strongPoints?.length > 0 && (
          <section className="card feedback-section">
            <h2><CheckCircle2 size={16} /> Strengths</h2>
            <ul className="feedback-list success">
              {strongPoints.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        )}
        {improvements?.length > 0 && (
          <section className="card feedback-section">
            <h2><Sparkles size={16} /> Improvements</h2>
            <ul className="feedback-list warning">
              {improvements.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </section>
        )}
      </div>

      {/* ── Pronunciation tips (speaking) ────────── */}
      {pronunciationTips?.length > 0 && (
        <section className="card feedback-section">
          <h2><Mic size={16} /> Pronunciation Tips</h2>
          <ul className="feedback-list info">
            {pronunciationTips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      )}

      {/* ── Grammar patterns ─────────────────────── */}
      {grammarPatterns?.length > 0 && (
        <section className="card feedback-section">
          <h2><AlertTriangle size={16} /> Grammar to Improve</h2>
          <ul className="feedback-list warning">
            {grammarPatterns.map((p) => <li key={p}>{p}</li>)}
          </ul>
        </section>
      )}

      {/* ── Grammar errors (writing) ──────────────── */}
      {grammarErrors?.length > 0 && (
        <section className="card feedback-section">
          <h2><AlertTriangle size={16} /> Grammar Issues ({grammarErrors.length})</h2>
          <div className="feedback-error-list">
            {grammarErrors.slice(0, 10).map((error, index) => (
              <div key={`${error.message}-${index}`} className="grammar-error-item">
                <p>{error.message}</p>
                {error.replacements?.length > 0 && (
                  <span>Suggestion: <strong>{error.replacements.slice(0, 3).join(', ')}</strong></span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Vocabulary upgrades ───────────────────── */}
      {vocabularySuggestions?.length > 0 && (
        <section className="card feedback-section">
          <h2>Vocabulary Upgrades</h2>
          <div className="feedback-tags">
            {vocabularySuggestions.map((word) => (
              <span key={word} className="badge badge-success">{word}</span>
            ))}
          </div>
        </section>
      )}

      {/* ── Sample band 7+ answer (speaking) ─────── */}
      {sampleAnswer && (
        <section className="card feedback-section sample-answer-section">
          <h2><BookOpen size={16} /> Sample Band 7+ Answer</h2>
          <p className="text-muted" style={{ fontSize: '0.84rem', marginBottom: 8 }}>Here's how a Band 7+ candidate might answer this topic:</p>
          <blockquote className="sample-answer-text">{sampleAnswer}</blockquote>
        </section>
      )}

      {/* ── Transcript + pauses ───────────────────── */}
      {transcript && (
        <section className="card feedback-section">
          <h2>Your Transcript</h2>
          <p className="transcript">{transcript}</p>
          {pauses?.length > 0 && (
            <>
              <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: 12 }}>
                Pauses detected ({pauses.length})
              </h3>
              <div className="pause-timeline">
                {pauses.map((pause, index) => (
                  <div key={`${pause.at}-${index}`} className="pause-item">
                    <span className="pause-at">{pause.at?.toFixed(1)}s</span>
                    <div className="pause-bar-track">
                      <div
                        className="pause-bar-fill"
                        style={{ width: `${Math.min((pause.duration / 5) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="pause-dur" style={{ color: pause.duration > 3 ? 'var(--danger)' : 'var(--warning)' }}>
                      {pause.duration?.toFixed(1)}s
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      {/* ── Resources ────────────────────────────── */}
      {skill === 'speaking' && (
        <section className="card feedback-section">
          <h2>📺 Improve Your Speaking</h2>
          <div className="feedback-resources">
            {[
              { title: 'IELTS Speaking Band 9 Full Mock', url: 'https://www.youtube.com/watch?v=MNkHe4V0rJk', type: 'youtube', source: 'E2 IELTS' },
              { title: 'How to Improve Fluency Fast', url: 'https://www.youtube.com/watch?v=TrXBrsMJ6fg', type: 'youtube', source: 'E2 IELTS' },
              { title: 'Speaking Band Descriptors', url: 'https://www.ielts.org/usa/ielts-for-test-takers/ielts-test-format/ielts-speaking-test', type: 'web', source: 'IELTS.org' },
            ].map((r, i) => (
              <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="feedback-resource-link" id={`speaking-resource-result-${i}`}>
                {r.type === 'youtube' ? <PlayCircle size={15} color="#ff0000" /> : <ExternalLink size={15} />}
                <span><strong>{r.title}</strong> · {r.source}</span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
