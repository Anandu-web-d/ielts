import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const SKILL_COLORS = {
  reading: '#0f8ca8',
  listening: '#7c3aed',
  writing: '#07966d',
  speaking: '#ea580c',
};

function mergeHistoryByDate(scoreHistory) {
  const dateMap = {};
  for (const [skill, entries = []] of Object.entries(scoreHistory || {})) {
    entries.forEach((entry) => {
      const rawDate = entry.date || entry.createdAt;
      if (!rawDate) return;
      const date = new Date(rawDate);
      const key = date.toISOString().slice(0, 10);
      if (!dateMap[key]) {
        dateMap[key] = {
          key,
          date: date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          sortValue: date.getTime(),
        };
      }
      dateMap[key][skill] = entry.score;
    });
  }
  return Object.values(dateMap)
    .sort((a, b) => a.sortValue - b.sortValue)
    .map(({ sortValue, ...item }) => item);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p>{label}</p>
      {payload.map((item) => (
        <span key={item.dataKey} style={{ color: item.color }}>
          {item.dataKey.charAt(0).toUpperCase() + item.dataKey.slice(1)}: <strong>{item.value}</strong>
        </span>
      ))}
    </div>
  );
};

export default function ProgressChart({ scoreHistory = {} }) {
  const data = mergeHistoryByDate(scoreHistory);

  if (!data.length) {
    return (
      <div className="chart-empty">
        Complete a test to see your progress chart.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 14, right: 20, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 4" stroke="var(--bg-border)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 9]} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }} />
        {Object.entries(SKILL_COLORS).map(([skill, color]) => (
          <Line
            key={skill}
            type="monotone"
            dataKey={skill}
            stroke={color}
            strokeWidth={3}
            dot={{ fill: color, strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
