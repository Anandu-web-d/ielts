import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import BandGauge from '../components/BandGauge';
import ProgressChart from '../components/ProgressChart';
import './Dashboard.css';

const SKILLS = ['reading', 'listening', 'writing', 'speaking'];
const SKILL_ICONS = { reading: '📖', listening: '🎧', writing: '✍️', speaking: '🎤' };

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/dashboard')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex-center" style={{ height: '60vh' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  const bandScores = data?.user?.bandScores || {};
  const overallBand = data?.user?.overallBand || 0;

  return (
    <div className="dashboard fade-in">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="heading-lg">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-muted">Track your progress and keep practicing to reach Band {user?.targetBand}</p>
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          {SKILLS.map((s) => (
            <Link key={s} to={`/practice/${s}`} className={`btn btn-sm skill-btn-${s}`}>
              {SKILL_ICONS[s]} {s.charAt(0).toUpperCase() + s.slice(1)}
            </Link>
          ))}
        </div>
      </div>

      {/* Band Score Gauges */}
      <section>
        <h2 className="section-title">Band Scores</h2>
        <div className="gauges-grid">
          <div className="overall-gauge card" style={{ gridColumn: 'span 1' }}>
            <BandGauge skill="overall" score={overallBand} label="Overall Band" />
            {user?.targetBand && (
              <div className="target-progress">
                <div className="flex-between" style={{ marginBottom: '0.5rem' }}>
                  <span className="text-sm text-muted">Target: Band {user.targetBand}</span>
                  <span className="text-sm" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
                    {overallBand > 0 ? `${((overallBand / user.targetBand) * 100).toFixed(0)}%` : '0%'}
                  </span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: overallBand > 0 ? `${Math.min((overallBand / user.targetBand) * 100, 100)}%` : '0%' }} />
                </div>
              </div>
            )}
          </div>
          {SKILLS.map((skill) => (
            <BandGauge
              key={skill}
              skill={skill}
              score={bandScores[skill]?.score || 0}
              count={bandScores[skill]?.count || 0}
            />
          ))}
        </div>
      </section>

      {/* Progress Chart */}
      <section>
        <h2 className="section-title">Score History</h2>
        <div className="card">
          <ProgressChart scoreHistory={data?.scoreHistory || {}} />
        </div>
      </section>

      {/* AI Suggestions */}
      {data?.aiSuggestions && (
        <section>
          <h2 className="section-title">🤖 AI Coach Recommendations</h2>
          <div className="card ai-tips-card">
            {data.aiSuggestions.studyPlan && (
              <div className="study-plan">
                <h3 className="heading-sm" style={{ marginBottom: '0.5rem' }}>📅 Your Weekly Study Plan</h3>
                <p className="text-muted">{data.aiSuggestions.studyPlan}</p>
              </div>
            )}
            {data.aiSuggestions.suggestions?.length > 0 && (
              <div>
                <h3 className="heading-sm" style={{ margin: '1.25rem 0 0.75rem' }}>💡 Improvement Tips</h3>
                <ul className="tips-list">
                  {data.aiSuggestions.suggestions.map((tip, i) => (
                    <li key={i} className="tip-item">
                      <span className="tip-num">{i + 1}</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.aiSuggestions.weakAreas?.length > 0 && (
              <div style={{ marginTop: '1.25rem' }}>
                <h3 className="heading-sm" style={{ marginBottom: '0.75rem' }}>⚠️ Focus Areas</h3>
                <div className="flex gap-1" style={{ flexWrap: 'wrap' }}>
                  {data.aiSuggestions.weakAreas.map((a) => (
                    <span key={a} className="badge badge-warning">{a}</span>
                  ))}
                </div>
              </div>
            )}
            <p className="text-sm text-muted" style={{ marginTop: '1rem', borderTop: '1px solid var(--bg-border)', paddingTop: '0.75rem' }}>
              💾 AI suggestions are personalized and cached for 24 hours
            </p>
          </div>
        </section>
      )}

      {/* Recent Submissions */}
      {data?.recentSubmissions?.length > 0 && (
        <section>
          <h2 className="section-title">Recent Practice</h2>
          <div className="submissions-list">
            {data.recentSubmissions.map((sub) => (
              <Link key={sub._id} to={`/results/${sub._id}`} className="submission-row card">
                <span className={`badge badge-${sub.skill}`}>{SKILL_ICONS[sub.skill]} {sub.skill}</span>
                <span className="sub-title">{sub.test?.title || 'Practice Test'}</span>
                <span className="sub-band">{sub.bandScore?.toFixed(1) || '–'}</span>
                <span className="text-muted text-sm">{new Date(sub.createdAt).toLocaleDateString()}</span>
                <span className="sub-arrow">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!data?.recentSubmissions?.length && (
        <section>
          <div className="card text-center" style={{ padding: '3rem' }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🚀</div>
            <h3 className="heading-md" style={{ marginBottom: '0.75rem' }}>Start Your First Practice Test</h3>
            <p className="text-muted" style={{ marginBottom: '2rem' }}>Complete a test to see your band scores and AI feedback here.</p>
            <div className="flex-center gap-2" style={{ flexWrap: 'wrap' }}>
              {SKILLS.map((s) => (
                <Link key={s} to={`/practice/${s}`} className="btn btn-secondary">
                  {SKILL_ICONS[s]} {s.charAt(0).toUpperCase() + s.slice(1)}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
