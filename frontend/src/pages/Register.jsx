import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', targetBand: '7.0' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, parseFloat(form.targetBand));
      toast.success('Account created. Welcome to IELTS Master AI.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-card card-glass fade-in">
        <div className="auth-logo">
          <span className="auth-mark"><Target aria-hidden="true" /></span>
          <span>IELTS Master AI</span>
        </div>
        <h1 className="heading-md">Create your account</h1>
        <p className="text-muted">Start with a target band and a focused study path.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="form-group" htmlFor="reg-name">
            <span className="label">Full name</span>
            <input id="reg-name" type="text" className="input" placeholder="Your name" value={form.name} onChange={set('name')} required />
          </label>
          <label className="form-group" htmlFor="reg-email">
            <span className="label">Email</span>
            <input id="reg-email" type="email" className="input" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </label>
          <label className="form-group" htmlFor="reg-password">
            <span className="label">Password</span>
            <input id="reg-password" type="password" className="input" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required />
          </label>
          <label className="form-group" htmlFor="reg-target">
            <span className="label">Target band score</span>
            <select id="reg-target" className="input" value={form.targetBand} onChange={set('targetBand')}>
              {['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'].map((band) => (
                <option key={band} value={band}>{band}</option>
              ))}
            </select>
          </label>
          <button id="register-submit-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Creating account...</> : <>Create account <ArrowRight aria-hidden="true" /></>}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
