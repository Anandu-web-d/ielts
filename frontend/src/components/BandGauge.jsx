import { useEffect, useState } from 'react';
import './BandGauge.css';

const SKILL_COLORS = {
  reading: '#22d3ee',
  listening: '#a78bfa',
  writing: '#34d399',
  speaking: '#fb923c',
  overall: '#6366f1',
};

const SKILL_ICONS = {
  reading: '📖',
  listening: '🎧',
  writing: '✍️',
  speaking: '🎤',
  overall: '⭐',
};

export default function BandGauge({ skill = 'overall', score = 0, label, count = 0 }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const color = SKILL_COLORS[skill] || SKILL_COLORS.overall;
  const icon = SKILL_ICONS[skill] || '📊';
  const displayLabel = label || skill.charAt(0).toUpperCase() + skill.slice(1);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  // SVG arc calculation
  const size = 120;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI; // half circle
  const maxScore = 9;
  const progress = Math.min(animatedScore / maxScore, 1);
  const dashOffset = circumference - progress * circumference;

  const getBandLabel = (s) => {
    if (s === 0) return 'Not tested';
    if (s >= 8.5) return 'Expert';
    if (s >= 7.5) return 'Very Good';
    if (s >= 6.5) return 'Good';
    if (s >= 5.5) return 'Competent';
    if (s >= 4.5) return 'Modest';
    return 'Limited';
  };

  return (
    <div className="band-gauge card fade-in">
      <div className="gauge-header">
        <span className="gauge-icon">{icon}</span>
        <span className="gauge-label">{displayLabel}</span>
      </div>
      <div className="gauge-svg-wrapper">
        <svg viewBox={`0 0 ${size} ${size / 2 + 10}`} className="gauge-svg">
          {/* Track */}
          <path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke="var(--bg-border)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress */}
          <path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)', filter: `drop-shadow(0 0 6px ${color})` }}
          />
        </svg>
        <div className="gauge-score-display">
          <span className="gauge-score" style={{ color }}>
            {score > 0 ? score.toFixed(1) : '–'}
          </span>
          <span className="gauge-max">/9.0</span>
        </div>
      </div>
      <div className="gauge-footer">
        <span className="gauge-band-label">{getBandLabel(score)}</span>
        {count > 0 && <span className="gauge-count">{count} attempt{count !== 1 ? 's' : ''}</span>}
      </div>
    </div>
  );
}
