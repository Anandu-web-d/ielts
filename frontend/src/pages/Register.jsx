import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', targetBand: '7.0' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, parseFloat(form.targetBand));
      toast.success('Account created! Welcome to IELTSPro 🎓');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card card-glass fade-in">
        <div className="auth-logo">
          <span>🎓</span>
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem' }}>
            IELTS<span style={{ color: 'var(--primary-light)' }}>Pro</span>
          </span>
        </div>
        <h1 className="heading-md" style={{ marginBottom: '0.5rem' }}>Create your account</h1>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Start your journey to Band 7+ today</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="form-group">
            <label className="label" htmlFor="reg-name">Full Name</label>
            <input id="reg-name" type="text" className="input" placeholder="Your Name"
              value={form.name} onChange={set('name')} required />
          </div>
          <div className="form-group">
            <label className="label" htmlFor="reg-email">Email</label>
            <input id="reg-email" type="email" className="input" placeholder="you@example.com"
              value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-group">
            <label className="label" htmlFor="reg-password">Password</label>
            <input id="reg-password" type="password" className="input" placeholder="Min. 6 characters"
              value={form.password} onChange={set('password')} required />
          </div>
          <div className="form-group">
            <label className="label" htmlFor="reg-target">Target Band Score</label>
            <select id="reg-target" className="input" value={form.targetBand} onChange={set('targetBand')}>
              {['5.0','5.5','6.0','6.5','7.0','7.5','8.0','8.5','9.0'].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <button id="register-submit-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</> : 'Create Account →'}
          </button>
        </form>

        <p className="text-muted text-center" style={{ marginTop: '1.5rem', fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
