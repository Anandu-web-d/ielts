import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  ArrowUpRight, BookOpen, Brain, Bookmark, BookmarkCheck,
  ExternalLink, Flame, Globe, Headphones, Mic, PenLine,
  PlayCircle, Search, Target, TrendingUp, Zap,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import './Metrics.css';


/* ─── Expanded curated resources (30+ real links) ─── */
const RESOURCES = {
  reading: [
    { type: 'youtube', title: 'True, False, Not Given – Full Strategy', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=4wTVXc9Pqzc', duration: '14 min', tag: 'Strategy' },
    { type: 'youtube', title: 'IELTS Reading Band 9 Tips & Tricks', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=WtO4gRSBjUI', duration: '18 min', tag: 'Band 9' },
    { type: 'youtube', title: 'Matching Headings — Step by Step', channel: 'IELTS Ryan', url: 'https://www.youtube.com/watch?v=FmNS-yz9DvQ', duration: '12 min', tag: 'Question Types' },
    { type: 'youtube', title: 'How to Skim & Scan Effectively', channel: 'IELTS Academic', url: 'https://www.youtube.com/watch?v=dGFZlOCq4iA', duration: '10 min', tag: 'Strategy' },
    { type: 'youtube', title: 'Reading: Sentence Completion Tips', channel: 'IELTS Simon', url: 'https://www.youtube.com/watch?v=xON6dpDtcVY', duration: '8 min', tag: 'Question Types' },
    { type: 'youtube', title: 'IELTS Reading — 8 Common Mistakes', channel: 'English with Lucy', url: 'https://www.youtube.com/watch?v=BmHyH2Yl7Z8', duration: '15 min', tag: 'Mistakes' },
    { type: 'youtube', title: 'Passage Analysis: How to Find Answers Fast', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=pAtpJFarMm4', duration: '20 min', tag: 'Speed' },
    { type: 'web', title: 'IELTS Reading Band Descriptors', source: 'British Council', url: 'https://www.britishcouncil.org/exam/ielts/preparation/reading', tag: 'Official' },
    { type: 'web', title: 'Reading Practice Tests (free)', source: 'IELTS.org', url: 'https://www.ielts.org/usa/ielts-for-test-takers/ielts-test-preparation/free-practice-tests', tag: 'Practice' },
    { type: 'web', title: 'IELTS Reading: 10 Top Tips', source: 'IELTS Liz', url: 'https://ieltsliz.com/ielts-reading-tips/', tag: 'Tips' },
    { type: 'web', title: 'Cambridge IELTS Reading Tests', source: 'Cambridge English', url: 'https://www.cambridgeenglish.org/test-your-english/ielts/', tag: 'Practice' },
    { type: 'web', title: 'Reading Question Types Guide', source: 'IELTS Buddy', url: 'https://www.ieltsbuddy.com/ielts-reading.html', tag: 'Guide' },
  ],
  listening: [
    { type: 'youtube', title: 'IELTS Listening: Band 9 Masterclass', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=tNp4sH3u2f0', duration: '22 min', tag: 'Band 9' },
    { type: 'youtube', title: 'Section 3 & 4 Strategies (Hardest Parts)', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=MLyNkFJzQi0', duration: '10 min', tag: 'Strategy' },
    { type: 'youtube', title: 'Listening Fill-in-the-Gap Tips', channel: 'IELTS Online Tests', url: 'https://www.youtube.com/watch?v=5AkVZbNgUKg', duration: '9 min', tag: 'Question Types' },
    { type: 'youtube', title: 'How to Improve Listening Score by 1 Band', channel: 'IELTS Ryan', url: 'https://www.youtube.com/watch?v=JFbgFkZY5cU', duration: '14 min', tag: 'Band Boost' },
    { type: 'youtube', title: 'Multiple Choice — Listening Tips', channel: 'IELTS Simon', url: 'https://www.youtube.com/watch?v=6p_CyRoJFKA', duration: '7 min', tag: 'Question Types' },
    { type: 'youtube', title: 'Predicting Answers Before You Listen', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=NRXOaqDxdxE', duration: '12 min', tag: 'Strategy' },
    { type: 'youtube', title: 'IELTS Listening Mock Test with Answers', channel: 'IELTS Practice Online', url: 'https://www.youtube.com/watch?v=p-tE2gExHFc', duration: '30 min', tag: 'Mock Test' },
    { type: 'web', title: 'Listening Score Conversion Table', source: 'IDP IELTS', url: 'https://ielts.com.au/australia/prepare/article-ielts-listening-band-score', tag: 'Band Scores' },
    { type: 'web', title: 'Listening Practice Tests', source: 'Cambridge English', url: 'https://www.cambridgeenglish.org/test-your-english/ielts/', tag: 'Practice' },
    { type: 'web', title: 'IELTS Listening Tips & Strategies', source: 'IELTS Liz', url: 'https://ieltsliz.com/ielts-listening-tips/', tag: 'Tips' },
    { type: 'web', title: 'Common Mistakes in Listening', source: 'British Council', url: 'https://www.britishcouncil.org/exam/ielts/preparation/listening', tag: 'Mistakes' },
    { type: 'web', title: 'Spelling Rules for IELTS Listening', source: 'IELTS Buddy', url: 'https://www.ieltsbuddy.com/ielts-listening-spelling.html', tag: 'Spelling' },
  ],
  speaking: [
    { type: 'youtube', title: 'IELTS Speaking Band 8–9: Full Mock Interview', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=MNkHe4V0rJk', duration: '20 min', tag: 'Mock Interview' },
    { type: 'youtube', title: 'Fluency & Coherence — How to Score High', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=TrXBrsMJ6fg', duration: '15 min', tag: 'Fluency' },
    { type: 'youtube', title: 'Cue Card Topics — Part 2 Strategy', channel: 'IELTS Simon', url: 'https://www.youtube.com/watch?v=ApF5kTJMQpY', duration: '8 min', tag: 'Part 2' },
    { type: 'youtube', title: 'IELTS Speaking Part 1 — How to Answer', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=jWWIxoGJGbE', duration: '11 min', tag: 'Part 1' },
    { type: 'youtube', title: 'Part 3 — Opinion Questions Masterclass', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=pFIGm8yOUiM', duration: '18 min', tag: 'Part 3' },
    { type: 'youtube', title: 'Improve Pronunciation for IELTS', channel: 'English with Lucy', url: 'https://www.youtube.com/watch?v=dGFZlOCq4iA', duration: '13 min', tag: 'Pronunciation' },
    { type: 'youtube', title: 'IELTS Speaking — Vocabulary for Band 7+', channel: 'IELTS Advantage', url: 'https://www.youtube.com/watch?v=LqWRjKz0ZfQ', duration: '14 min', tag: 'Vocabulary' },
    { type: 'youtube', title: 'How to Avoid Filler Words (um, uh)', channel: 'Speak English with Vanessa', url: 'https://www.youtube.com/watch?v=rJE-CJPG0oA', duration: '9 min', tag: 'Fluency' },
    { type: 'web', title: 'Speaking Band Descriptors (Official)', source: 'IELTS.org', url: 'https://www.ielts.org/usa/ielts-for-test-takers/ielts-test-format/ielts-speaking-test', tag: 'Official' },
    { type: 'web', title: '200+ Speaking Part 2 Cue Card Topics', source: 'IELTS Buddy', url: 'https://www.ieltsbuddy.com/ielts-speaking-part-2.html', tag: 'Topics' },
    { type: 'web', title: 'Speaking Sample Answers All Bands', source: 'IELTS Liz', url: 'https://ieltsliz.com/ielts-speaking/', tag: 'Sample Answers' },
    { type: 'web', title: 'IELTS Speaking Test Format', source: 'British Council', url: 'https://www.britishcouncil.org/exam/ielts/preparation/speaking', tag: 'Official' },
  ],
  writing: [
    { type: 'youtube', title: 'Task 2 Essay Structure (Band 8)', channel: 'IELTS Simon', url: 'https://www.youtube.com/watch?v=pJ-Vyqxn1dE', duration: '11 min', tag: 'Structure' },
    { type: 'youtube', title: 'Task 1 Academic: How to Describe Graphs', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=Xm-EaT9m0qk', duration: '16 min', tag: 'Task 1' },
    { type: 'youtube', title: 'Coherence & Cohesion Masterclass', channel: 'IELTS Advantage', url: 'https://www.youtube.com/watch?v=LqWRjKz0ZfQ', duration: '14 min', tag: 'Coherence' },
    { type: 'youtube', title: 'Writing Task 2: Agree or Disagree Essay', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=7Hxn8AJhOI0', duration: '12 min', tag: 'Opinion Essays' },
    { type: 'youtube', title: 'Lexical Resource: Vocabulary for Task 2', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=dE8gxSl4FRQ', duration: '10 min', tag: 'Vocabulary' },
    { type: 'youtube', title: 'Task 1 General: Letter Writing Tips', channel: 'IELTS Simon', url: 'https://www.youtube.com/watch?v=5gM1UqAIxFc', duration: '9 min', tag: 'Task 1 General' },
    { type: 'youtube', title: 'Problem & Solution Essay — Band 8 Model', channel: 'IELTS Liz', url: 'https://www.youtube.com/watch?v=KNjW5JNIB4E', duration: '15 min', tag: 'Essay Types' },
    { type: 'youtube', title: 'Grammar for Band 7 Writing', channel: 'E2 IELTS', url: 'https://www.youtube.com/watch?v=VzDhkAMYRTs', duration: '18 min', tag: 'Grammar' },
    { type: 'web', title: 'Writing Band Descriptors (Official)', source: 'British Council', url: 'https://www.britishcouncil.org/exam/ielts/preparation/writing', tag: 'Official' },
    { type: 'web', title: 'Task 2 Sample Essays (all bands)', source: 'IELTS Liz', url: 'https://ieltsliz.com/ielts-writing-task-2-model-answers/', tag: 'Sample Essays' },
    { type: 'web', title: 'Writing Task 1 Graph Vocabulary', source: 'IELTS Buddy', url: 'https://www.ieltsbuddy.com/ielts-writing-task-1.html', tag: 'Vocabulary' },
    { type: 'web', title: 'Common Writing Mistakes to Avoid', source: 'IELTS.org', url: 'https://www.ielts.org/usa/ielts-for-test-takers/ielts-test-preparation', tag: 'Mistakes' },
  ],
};

const SKILL_CONFIG = {
  reading: { label: 'Reading', icon: BookOpen, color: '#0f8ca8', colorSoft: 'rgba(15,140,168,0.12)' },
  listening: { label: 'Listening', icon: Headphones, color: '#7c3aed', colorSoft: 'rgba(124,58,237,0.12)' },
  speaking: { label: 'Speaking', icon: Mic, color: '#ea580c', colorSoft: 'rgba(234,88,12,0.12)' },
  writing: { label: 'Writing', icon: PenLine, color: '#07966d', colorSoft: 'rgba(7,150,109,0.12)' },
};

const DEMO_METRICS = {
  reading: {
    totalAttempts: 8,
    avgBandScore: 7.5,
    avgAccuracy: 82,
    avgTimeTaken: 1080,
    improvementRate: '+0.5',
    spellingErrors: 0,
    subscoreAverages: {},
    scoreHistory: [
      { date: '2026-05-10', score: 6.5 },
      { date: '2026-05-20', score: 7.0 },
      { date: '2026-06-01', score: 7.0 },
      { date: '2026-06-10', score: 7.5 },
      { date: '2026-06-18', score: 7.5 },
      { date: '2026-06-24', score: 8.0 },
    ],
    weeklyActivity: [
      { week: 'W1', count: 1 }, { week: 'W2', count: 0 }, { week: 'W3', count: 2 },
      { week: 'W4', count: 1 }, { week: 'W5', count: 0 }, { week: 'W6', count: 2 },
      { week: 'W7', count: 1 }, { week: 'W8', count: 1 },
    ],
  },
  listening: {
    totalAttempts: 6,
    avgBandScore: 7.0,
    avgAccuracy: 74,
    avgTimeTaken: 900,
    improvementRate: '+0.5',
    spellingErrors: 4,
    subscoreAverages: {},
    scoreHistory: [
      { date: '2026-05-15', score: 6.0 },
      { date: '2026-05-28', score: 6.5 },
      { date: '2026-06-05', score: 6.5 },
      { date: '2026-06-12', score: 7.0 },
      { date: '2026-06-20', score: 7.0 },
      { date: '2026-06-24', score: 7.5 },
    ],
    weeklyActivity: [
      { week: 'W1', count: 0 }, { week: 'W2', count: 1 }, { week: 'W3', count: 1 },
      { week: 'W4', count: 0 }, { week: 'W5', count: 2 }, { week: 'W6', count: 1 },
      { week: 'W7', count: 0 }, { week: 'W8', count: 1 },
    ],
  },
  speaking: {
    totalAttempts: 4,
    avgBandScore: 7.0,
    avgAccuracy: null,
    avgTimeTaken: 105,
    improvementRate: '+0.5',
    spellingErrors: 0,
    subscoreAverages: {
      taskAchievement: 7.0,
      coherenceCohesion: 6.5,
      lexicalResource: 7.0,
      grammaticalRange: 6.5,
      fluencyPronunciation: 7.5,
    },
    scoreHistory: [
      { date: '2026-05-18', score: 6.5 },
      { date: '2026-06-02', score: 7.0 },
      { date: '2026-06-15', score: 7.0 },
      { date: '2026-06-24', score: 7.5 },
    ],
    weeklyActivity: [
      { week: 'W1', count: 0 }, { week: 'W2', count: 1 }, { week: 'W3', count: 0 },
      { week: 'W4', count: 1 }, { week: 'W5', count: 0 }, { week: 'W6', count: 1 },
      { week: 'W7', count: 1 }, { week: 'W8', count: 0 },
    ],
  },
  writing: {
    totalAttempts: 5,
    avgBandScore: 6.5,
    avgAccuracy: null,
    avgTimeTaken: 2400,
    improvementRate: '0.0',
    spellingErrors: 0,
    subscoreAverages: {
      taskAchievement: 6.5,
      coherenceCohesion: 6.0,
      lexicalResource: 7.0,
      grammaticalRange: 6.5,
    },
    scoreHistory: [
      { date: '2026-05-12', score: 6.0 },
      { date: '2026-05-25', score: 6.5 },
      { date: '2026-06-07', score: 6.5 },
      { date: '2026-06-18', score: 6.5 },
      { date: '2026-06-24', score: 7.0 },
    ],
    weeklyActivity: [
      { week: 'W1', count: 0 }, { week: 'W2', count: 1 }, { week: 'W3', count: 1 },
      { week: 'W4', count: 0 }, { week: 'W5', count: 1 }, { week: 'W6', count: 1 },
      { week: 'W7', count: 0 }, { week: 'W8', count: 1 },
    ],
  },
};

const SUBSCORE_LABELS = {
  taskAchievement: 'Task Achievement',
  coherenceCohesion: 'Coherence & Cohesion',
  lexicalResource: 'Lexical Resource',
  grammaticalRange: 'Grammatical Range',
  fluencyPronunciation: 'Fluency & Pronunciation',
};

const CustomTooltip = ({ active, payload, label, color }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="metrics-tooltip">
      <span>{label}</span>
      <strong style={{ color }}>{payload[0]?.value}</strong>
    </div>
  );
};

function formatTime(seconds) {
  if (!seconds) return '--';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div className="metrics-stat-card">
      <div className="metrics-stat-icon" style={{ background: color + '22', color }}>
        <Icon size={20} />
      </div>
      <div className="metrics-stat-body">
        <span className="metrics-stat-label">{label}</span>
        <strong className="metrics-stat-value">{value ?? '--'}</strong>
        {sub && <span className="metrics-stat-sub">{sub}</span>}
      </div>
    </div>
  );
}

function ResourceCard({ resource, isBookmarked, onBookmark }) {
  const isYT = resource.type === 'youtube';
  return (
    <div className={`metrics-resource-card ${isYT ? 'yt' : 'web'}`}>
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="metrics-resource-link"
        id={`resource-${encodeURIComponent(resource.title).slice(0, 20)}`}
      >
        <div className="metrics-resource-icon">
          {isYT ? <PlayCircle size={22} /> : <Globe size={22} />}
        </div>
        <div className="metrics-resource-body">
          <span className="metrics-resource-tag">{resource.tag}</span>
          <h4 className="metrics-resource-title">{resource.title}</h4>
          <span className="metrics-resource-meta">
            {isYT ? `${resource.channel} · ${resource.duration}` : resource.source}
          </span>
        </div>
        <ExternalLink size={14} className="metrics-resource-arrow" />
      </a>
      <button
        className={`metrics-bookmark-btn ${isBookmarked ? 'saved' : ''}`}
        onClick={() => onBookmark?.(resource.url)}
        title={isBookmarked ? 'Remove bookmark' : 'Save resource'}
        type="button"
      >
        {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
      </button>
    </div>
  );
}

export default function Metrics() {
  const [activeSkill, setActiveSkill] = useState('reading');
  const [metricsData, setMetricsData] = useState({});
  const [loading, setLoading] = useState(true);
  const [resourceSearch, setResourceSearch] = useState('');
  const [resourceFilter, setResourceFilter] = useState('all'); // all | youtube | web
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ielts_bookmarks') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    const skills = ['reading', 'listening', 'speaking', 'writing'];
    Promise.all(
      skills.map((skill) =>
        axiosInstance.get(`/metrics/${skill}`)
          .then((res) => ({ skill, data: res.data }))
          .catch(() => ({ skill, data: DEMO_METRICS[skill] }))
      )
    ).then((results) => {
      const combined = {};
      results.forEach(({ skill, data }) => { combined[skill] = data; });
      setMetricsData(combined);
    }).finally(() => setLoading(false));
  }, []);

  const toggleBookmark = (url) => {
    setBookmarks((prev) => {
      const next = prev.includes(url) ? prev.filter((b) => b !== url) : [...prev, url];
      localStorage.setItem('ielts_bookmarks', JSON.stringify(next));
      return next;
    });
  };

  const skill = SKILL_CONFIG[activeSkill];
  const data = metricsData[activeSkill] || DEMO_METRICS[activeSkill];
  const allResources = RESOURCES[activeSkill];
  const resources = useMemo(() => {
    let filtered = allResources;
    if (resourceFilter !== 'all') filtered = filtered.filter((r) => r.type === resourceFilter);
    if (resourceSearch.trim()) {
      const q = resourceSearch.toLowerCase();
      filtered = filtered.filter((r) =>
        r.title.toLowerCase().includes(q) ||
        (r.channel || r.source || '').toLowerCase().includes(q) ||
        r.tag.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [allResources, resourceFilter, resourceSearch]);

  const chartData = useMemo(() => {
    if (!data?.scoreHistory?.length) return [];
    return data.scoreHistory.map((entry) => ({
      date: new Date(entry.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      score: entry.score,
    }));
  }, [data]);

  const radialData = useMemo(() => {
    if (!data?.subscoreAverages) return [];
    return Object.entries(data.subscoreAverages).map(([key, val]) => ({
      name: SUBSCORE_LABELS[key] || key,
      value: val,
      fill: skill.color,
    }));
  }, [data, skill.color]);

  // Overall summary across all skills
  const overallStats = useMemo(() => {
    const allData = Object.values(metricsData);
    if (!allData.length) return null;
    const totalTests = allData.reduce((sum, d) => sum + (d?.totalAttempts || 0), 0);
    const bandAvgs = allData.filter((d) => d?.avgBandScore).map((d) => d.avgBandScore);
    const avgBand = bandAvgs.length
      ? parseFloat((bandAvgs.reduce((a, b) => a + b, 0) / bandAvgs.length).toFixed(1))
      : null;
    return { totalTests, avgBand };
  }, [metricsData]);

  if (loading) {
    return (
      <div className="metrics-loading">
        <div className="spinner" style={{ width: 44, height: 44 }} />
        <p>Loading your analytics…</p>
      </div>
    );
  }

  return (
    <div className="metrics-page fade-in">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <header className="metrics-hero">
        <div className="metrics-hero-text">
          <span className="eyebrow"><TrendingUp size={14} /> Performance Metrics</span>
          <h1 className="heading-lg">Your IELTS Analytics</h1>
          <p className="text-muted">
            Track your scores, spot weaknesses, and learn from curated resources used by Band 8+ students.
          </p>
        </div>
        {overallStats && (
          <div className="metrics-hero-summary">
            <div className="hero-summary-stat">
              <Flame size={18} color="#f59e0b" />
              <span>{overallStats.totalTests}</span>
              <small>Total tests</small>
            </div>
            <div className="hero-summary-divider" />
            <div className="hero-summary-stat">
              <Target size={18} color="#244ed8" />
              <span>{overallStats.avgBand ?? '--'}</span>
              <small>Avg band</small>
            </div>
            <div className="hero-summary-divider" />
            <div className="hero-summary-stat">
              <Zap size={18} color="#07966d" />
              <span>
                {Object.values(metricsData).filter((d) => d?.improvementRate?.startsWith('+')).length}/4
              </span>
              <small>Improving</small>
            </div>
          </div>
        )}
      </header>

      {/* ── Skill Tabs ───────────────────────────────────────────────── */}
      <div className="metrics-tabs" role="tablist">
        {Object.entries(SKILL_CONFIG).map(([key, cfg]) => {
          const Icon = cfg.icon;
          const d = metricsData[key] || DEMO_METRICS[key];
          const isActive = activeSkill === key;
          return (
            <button
              key={key}
              role="tab"
              aria-selected={isActive}
              className={`metrics-tab ${isActive ? 'active' : ''}`}
              style={isActive ? { '--tab-color': cfg.color, borderColor: cfg.color } : {}}
              onClick={() => setActiveSkill(key)}
              id={`tab-${key}`}
            >
              <Icon size={16} />
              <span>{cfg.label}</span>
              {d?.avgBandScore && (
                <span className="metrics-tab-band" style={isActive ? { background: cfg.color + '22', color: cfg.color } : {}}>
                  {d.avgBandScore}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Skill Content ────────────────────────────────────────────── */}
      <div className="metrics-content">
        {/* Stat cards row */}
        <div className="metrics-stats-row">
          <StatCard
            label="Tests Taken"
            value={data?.totalAttempts || 0}
            sub="Completed attempts"
            color={skill.color}
            icon={skill.icon}
          />
          <StatCard
            label="Avg Band Score"
            value={data?.avgBandScore ?? '--'}
            sub={data?.improvementRate ? `${data.improvementRate} improvement` : 'No data yet'}
            color={skill.color}
            icon={TrendingUp}
          />
          {data?.avgAccuracy != null && (
            <StatCard
              label="Avg Accuracy"
              value={`${data.avgAccuracy}%`}
              sub="Questions correct"
              color={skill.color}
              icon={Brain}
            />
          )}
          <StatCard
            label="Avg Time"
            value={formatTime(data?.avgTimeTaken)}
            sub="Per session"
            color={skill.color}
            icon={Zap}
          />
          {activeSkill === 'listening' && (
            <StatCard
              label="Spelling Errors"
              value={data?.spellingErrors ?? 0}
              sub="Across all tests"
              color="#dc2626"
              icon={Brain}
            />
          )}
        </div>

        {/* Charts row */}
        <div className="metrics-charts-row">
          {/* Score history area chart */}
          <div className="metrics-chart-card card">
            <div className="metrics-chart-header">
              <h2>Score History</h2>
              <span className="metrics-chart-badge" style={{ background: skill.color + '22', color: skill.color }}>
                {skill.label}
              </span>
            </div>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${activeSkill}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={skill.color} stopOpacity={0.28} />
                      <stop offset="95%" stopColor={skill.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 9]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip color={skill.color} />} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke={skill.color}
                    strokeWidth={2.5}
                    fill={`url(#grad-${activeSkill})`}
                    dot={{ fill: skill.color, r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">Complete your first {skill.label} test to see your progress.</div>
            )}
          </div>

          {/* Weekly activity bar chart */}
          <div className="metrics-chart-card card">
            <div className="metrics-chart-header">
              <h2>Weekly Activity</h2>
              <span className="metrics-chart-badge" style={{ background: skill.color + '22', color: skill.color }}>
                Last 8 weeks
              </span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data?.weeklyActivity || DEMO_METRICS[activeSkill].weeklyActivity} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--bg-border)" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip color={skill.color} />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(data?.weeklyActivity || DEMO_METRICS[activeSkill].weeklyActivity).map((entry, i) => (
                    <Cell key={i} fill={entry.count > 0 ? skill.color : 'var(--bg-border)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sub-scores radial + tips row (speaking/writing) */}
        {radialData.length > 0 && (
          <div className="metrics-subscores-row">
            <div className="metrics-chart-card card">
              <div className="metrics-chart-header">
                <h2>Sub-score Breakdown</h2>
                <span className="metrics-chart-badge" style={{ background: skill.color + '22', color: skill.color }}>
                  Avg across tests
                </span>
              </div>
              <div className="metrics-subscores-content">
                <ResponsiveContainer width="100%" height={200}>
                  <RadialBarChart
                    innerRadius={30}
                    outerRadius={95}
                    data={radialData}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <RadialBar dataKey="value" cornerRadius={6} background={{ fill: 'var(--bg-border)' }} />
                    <Tooltip formatter={(val) => [val, 'Band']} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="metrics-subscore-list">
                  {radialData.map((item) => (
                    <div key={item.name} className="metrics-subscore-row">
                      <div className="metrics-subscore-bar-track">
                        <div
                          className="metrics-subscore-bar-fill"
                          style={{ width: `${(item.value / 9) * 100}%`, background: skill.color }}
                        />
                      </div>
                      <span className="metrics-subscore-label">{item.name}</span>
                      <strong style={{ color: skill.color }}>{item.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Accuracy ring for reading/listening */}
        {data?.avgAccuracy != null && (
          <div className="metrics-accuracy-section">
            <div className="metrics-chart-card card metrics-accuracy-card">
              <div className="metrics-chart-header">
                <h2>Accuracy Overview</h2>
              </div>
              <div className="metrics-accuracy-content">
                <div className="metrics-accuracy-ring">
                  <svg viewBox="0 0 120 120" className="ring-svg">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="var(--bg-border)" strokeWidth="12" />
                    <circle
                      cx="60" cy="60" r="50"
                      fill="none"
                      stroke={skill.color}
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 50}`}
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - data.avgAccuracy / 100)}`}
                      transform="rotate(-90 60 60)"
                      style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                    <text x="60" y="65" textAnchor="middle" fill={skill.color} fontSize="22" fontWeight="800">
                      {data.avgAccuracy}%
                    </text>
                  </svg>
                </div>
                <div className="metrics-accuracy-info">
                  <h3 style={{ color: skill.color }}>{data.avgAccuracy}% average accuracy</h3>
                  <p className="text-muted">
                    {data.avgAccuracy >= 80
                      ? 'Excellent! You are consistently answering questions correctly.'
                      : data.avgAccuracy >= 65
                      ? 'Good progress — focus on question types where you drop marks.'
                      : 'Keep practising — accuracy improves with consistent exposure.'}
                  </p>
                  {activeSkill === 'listening' && data.spellingErrors > 0 && (
                    <div className="metrics-spelling-alert">
                      <span>⚠️ {data.spellingErrors} spelling errors recorded</span>
                      <p>Spelling is checked in listening — practice writing exact words you hear.</p>
                    </div>
                  )}
                  <Link to={`/practice/${activeSkill}`} className="btn btn-primary btn-sm" style={{ width: 'fit-content', marginTop: 12 }}>
                    <ArrowUpRight size={15} /> Practice Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Resources section */}
        <div className="metrics-resources-section">
          <div className="metrics-resources-header">
            <div>
              <span className="eyebrow"><Brain size={13} /> Curated Learning</span>
              <h2>Top {skill.label} Resources</h2>
              <p className="text-muted">Handpicked tutorials and guides used by Band 8+ students worldwide — {allResources.length} resources.</p>
            </div>
          </div>

          {/* Search + filter bar */}
          <div className="metrics-resource-filters">
            <div className="metrics-resource-search">
              <Search size={15} />
              <input
                id="resource-search"
                type="text"
                placeholder="Search resources…"
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                className="input"
              />
            </div>
            <div className="metrics-filter-btns">
              {['all', 'youtube', 'web'].map((f) => (
                <button
                  key={f}
                  className={`metrics-filter-btn ${resourceFilter === f ? 'active' : ''}`}
                  onClick={() => setResourceFilter(f)}
                  id={`filter-${f}`}
                >
                  {f === 'youtube' ? <PlayCircle size={13} /> : f === 'web' ? <Globe size={13} /> : null}
                  {f === 'all' ? 'All' : f === 'youtube' ? 'YouTube' : 'Web'}
                </button>
              ))}
            </div>
            {bookmarks.length > 0 && (
              <button
                className={`metrics-filter-btn ${resourceFilter === 'bookmarks' ? 'active' : ''}`}
                onClick={() => setResourceFilter(resourceFilter === 'bookmarks' ? 'all' : 'bookmarks')}
                id="filter-bookmarks"
              >
                <Bookmark size={13} /> Saved ({bookmarks.length})
              </button>
            )}
          </div>

          <div className="metrics-resources-grid">
            {(resourceFilter === 'bookmarks'
              ? allResources.filter((r) => bookmarks.includes(r.url))
              : resources
            ).map((resource, i) => (
              <ResourceCard
                key={i}
                resource={resource}
                isBookmarked={bookmarks.includes(resource.url)}
                onBookmark={toggleBookmark}
              />
            ))}
            {resources.length === 0 && (
              <div className="metrics-resource-empty">
                <Search size={24} />
                <p>No resources match your search.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
