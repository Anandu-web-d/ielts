import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, Headphones, Mic, PenLine, Star } from 'lucide-react';
import './BandGauge.css';

const SKILL_COLORS = {
  reading: '#0f8ca8',
  listening: '#7c3aed',
  writing: '#07966d',
  speaking: '#ea580c',
  overall: '#244ed8',
};

const SKILL_ICONS = {
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
  overall: Star,
};

export default function BandGauge({ skill = 'overall', score = 0, label, count = 0 }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const color = SKILL_COLORS[skill] || SKILL_COLORS.overall;
  const Icon = SKILL_ICONS[skill] || BarChart3;
  const displayLabel = label || skill.charAt(0).toUpperCase() + skill.slice(1);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const size = 120;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const progress = Math.min(animatedScore / 9, 1);
  const dashOffset = circumference - progress * circumference;

  const getBandLabel = (value) => {
    if (!value) return 'Not tested';
    if (value >= 8.5) return 'Expert';
    if (value >= 7.5) return 'Very good';
    if (value >= 6.5) return 'Good';
    if (value >= 5.5) return 'Competent';
    if (value >= 4.5) return 'Modest';
    return 'Limited';
  };

  return (
    <div className="band-gauge card fade-in">
      <div className="gauge-header">
        <span className="gauge-icon" style={{ color }}>
          <Icon aria-hidden="true" />
        </span>
        <span className="gauge-label">{displayLabel}</span>
      </div>
      <div className="gauge-svg-wrapper">
        <svg viewBox={`0 0 ${size} ${size / 2 + 10}`} className="gauge-svg" aria-hidden="true">
          <path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke="var(--bg-border)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <path
            d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.22, 1, 0.36, 1)' }}
          />
        </svg>
        <div className="gauge-score-display">
          <span className="gauge-score" style={{ color }}>
            {score > 0 ? score.toFixed(1) : '--'}
          </span>
          <span className="gauge-max">/9</span>
        </div>
      </div>
      <div className="gauge-footer">
        <span className="gauge-band-label">{getBandLabel(score)}</span>
        {count > 0 && <span className="gauge-count">{count} attempt{count === 1 ? '' : 's'}</span>}
      </div>
    </div>
  );
}
