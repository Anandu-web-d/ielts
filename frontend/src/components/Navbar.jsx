import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/dashboard', icon: '⚡', label: 'Dashboard' },
  { to: '/practice/reading', icon: '📖', label: 'Reading' },
  { to: '/practice/listening', icon: '🎧', label: 'Listening' },
  { to: '/practice/writing', icon: '✍️', label: 'Writing' },
  { to: '/practice/speaking', icon: '🎤', label: 'Speaking' },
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
        <span className="logo-icon">🎓</span>
        <span className="logo-text">IELTS<span className="logo-accent">Pro</span></span>
      </div>

      {user && (
        <div className="navbar-user">
          <div className="user-avatar">{user.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className="user-band">Target: Band {user.targetBand}</span>
          </div>
        </div>
      )}

      <nav className="navbar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            <span className="nav-indicator" />
          </NavLink>
        ))}
      </nav>

      <div className="navbar-footer">
        <button className="btn btn-secondary btn-sm" onClick={handleLogout} id="logout-btn">
          Sign Out
        </button>
      </div>
    </aside>
  );
}
