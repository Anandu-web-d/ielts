import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const SKILL_COLORS = {
  reading: '#22d3ee',
  listening: '#a78bfa',
  writing: '#34d399',
  speaking: '#fb923c',
};

function mergeHistoryByDate(scoreHistory) {
  const dateMap = {};
  for (const [skill, entries] of Object.entries(scoreHistory)) {
    entries.forEach((entry) => {
      const date = new Date(entry.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      if (!dateMap[date]) dateMap[date] = { date };
      dateMap[date][skill] = entry.score;
    });
  }
  return Object.values(dateMap).sort((a, b) => new Date(a.date) - new Date(b.date));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--bg-border)',
      borderRadius: '8px',
      padding: '0.75rem 1rem',
      fontSize: '0.85rem',
    }}>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, margin: '2px 0' }}>
          {p.dataKey.charAt(0).toUpperCase() + p.dataKey.slice(1)}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function ProgressChart({ scoreHistory = {} }) {
  const data = mergeHistoryByDate(scoreHistory);
  const hasData = data.length > 0;

  if (!hasData) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        Complete a test to see your progress chart
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 9]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }} />
        {Object.keys(SKILL_COLORS).map((skill) => (
          <Line
            key={skill}
            type="monotone"
            dataKey={skill}
            stroke={SKILL_COLORS[skill]}
            strokeWidth={2.5}
            dot={{ fill: SKILL_COLORS[skill], strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
