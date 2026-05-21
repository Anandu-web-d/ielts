export default function FeedbackCard({ submission }) {
  if (!submission) return null;

  const { skill, bandScore, subscores, overallFeedback, strongPoints, improvements,
    grammarErrors, vocabularySuggestions, correctCount, incorrectCount,
    spellingErrors, wrongAnswers, breakdown, transcript, pauses, wordCount } = submission;

  const subScoreItems = subscores
    ? Object.entries(subscores).filter(([, v]) => v != null)
    : [];

  const BandPill = ({ label, score }) => (
    <div style={{
      background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
      display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'center', flex: 1, minWidth: 100,
    }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'capitalize' }}>
        {label.replace(/([A-Z])/g, ' $1').trim()}
      </span>
      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: score >= 7 ? 'var(--success)' : score >= 5.5 ? 'var(--accent-warm)' : 'var(--danger)' }}>
        {score?.toFixed(1)}
      </span>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Overall Band */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="text-muted" style={{ marginBottom: '0.25rem' }}>Overall Band Score</div>
          <div style={{ fontSize: '3.5rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: 'var(--primary-light)' }}>
            {bandScore?.toFixed(1) || '–'}
          </div>
        </div>
        <span className={`badge badge-${skill}`} style={{ fontSize: '1rem', padding: '0.5rem 1.25rem' }}>
          {skill?.toUpperCase()}
        </span>
      </div>

      {/* Sub-scores */}
      {subScoreItems.length > 0 && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '1rem' }}>Score Breakdown</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {subScoreItems.map(([key, val]) => <BandPill key={key} label={key} score={val} />)}
          </div>
        </div>
      )}

      {/* Reading/Listening Stats */}
      {(typeof correctCount === 'number') && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '1rem' }}>Answer Analysis</h3>
          <div className="grid-4" style={{ gap: '1rem' }}>
            {[
              { label: 'Correct', value: correctCount, color: 'var(--success)' },
              { label: 'Incorrect', value: incorrectCount, color: 'var(--danger)' },
              { label: 'Spelling', value: spellingErrors || 0, color: 'var(--accent-warm)' },
              { label: 'Wrong', value: wrongAnswers || 0, color: 'var(--danger)' },
            ].map((item) => (
              <div key={item.label} style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: item.color }}>{item.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      {overallFeedback && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>💬 Examiner Feedback</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>{overallFeedback}</p>
          {wordCount && <p style={{ marginTop: '0.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Word count: {wordCount}</p>}
        </div>
      )}

      {/* Strong Points & Improvements */}
      <div className="grid-2">
        {strongPoints?.length > 0 && (
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: '0.75rem', color: 'var(--success)' }}>✅ Strengths</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {strongPoints.map((p, i) => (
                <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', paddingLeft: '1rem', borderLeft: '2px solid var(--success)' }}>{p}</li>
              ))}
            </ul>
          </div>
        )}
        {improvements?.length > 0 && (
          <div className="card">
            <h3 className="heading-sm" style={{ marginBottom: '0.75rem', color: 'var(--accent-warm)' }}>🎯 Improvements</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {improvements.map((p, i) => (
                <li key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', paddingLeft: '1rem', borderLeft: '2px solid var(--accent-warm)' }}>{p}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Grammar Errors */}
      {grammarErrors?.length > 0 && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '0.75rem', color: 'var(--danger)' }}>
            ⚠️ Grammar Issues ({grammarErrors.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: 300, overflowY: 'auto' }}>
            {grammarErrors.map((err, i) => (
              <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--danger)' }}>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{err.message}</p>
                {err.replacements?.length > 0 && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--success)' }}>💡 Suggestion: {err.replacements.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vocabulary */}
      {vocabularySuggestions?.length > 0 && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>📚 Vocabulary Suggestions</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {vocabularySuggestions.map((v, i) => (
              <span key={i} className="badge badge-success">{v}</span>
            ))}
          </div>
        </div>
      )}

      {/* Speaking: Transcript + Pauses */}
      {transcript && (
        <div className="card">
          <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>📝 Transcript</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.8', fontStyle: 'italic' }}>{transcript}</p>
          {pauses?.length > 0 && (
            <>
              <h4 style={{ margin: '1rem 0 0.5rem', fontSize: '0.9rem', color: 'var(--accent-warm)' }}>
                ⏸️ Pause Detection ({pauses.length} pause{pauses.length !== 1 ? 's' : ''})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {pauses.map((p, i) => (
                  <span key={i} className="badge badge-warning">at {p.at.toFixed(1)}s — {p.duration.toFixed(1)}s long</span>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
