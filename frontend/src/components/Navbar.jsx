import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Headphones,
  LogOut,
  Mic,
  PenLine,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: BarChart3, label: 'Dashboard' },
  { to: '/metrics', icon: TrendingUp, label: 'Metrics' },
  { to: '/planner', icon: CalendarClock, label: 'Planner' },
  { to: '/mock-test', icon: ClipboardCheck, label: 'Mock Test' },
  { to: '/practice/reading', icon: BookOpen, label: 'Reading' },
  { to: '/practice/listening', icon: Headphones, label: 'Listening' },
  { to: '/practice/writing', icon: PenLine, label: 'Writing' },
  { to: '/practice/speaking', icon: Mic, label: 'Speaking' },
  { to: '/vocabulary', icon: Sparkles, label: 'Vocabulary' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="navbar">
      <div className="navbar-logo">
        <div className="logo-mark" aria-hidden="true">
          <Target />
        </div>
        <div>
          <span className="logo-text">IELTS Master</span>
          <span className="logo-subtitle">AI examiner studio</span>
        </div>
      </div>

      {user && (
        <div className="navbar-user">
          <div className="user-avatar">{user.name?.[0]?.toUpperCase() || 'S'}</div>
          <div className="user-info">
            <span className="user-name">{user.name || 'Student'}</span>
            <span className="user-band">Target Band {user.targetBand || '8.0'}</span>
          </div>
        </div>
      )}

      <nav className="navbar-nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon className="nav-icon" aria-hidden="true" />
              <span className="nav-label">{item.label}</span>
              <span className="nav-indicator" />
            </NavLink>
          );
        })}
      </nav>

      <div className="navbar-footer">
        <div className="quick-target">
          <span>Next review</span>
          <strong>Writing Task 2</strong>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout} id="logout-btn">
          <LogOut aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
