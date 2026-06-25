import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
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
        <h1 className="heading-md">Welcome back</h1>
        <p className="text-muted">Continue your IELTS preparation studio.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="form-group" htmlFor="email">
            <span className="label">Email</span>
            <input id="email" type="email" className="input" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />
          </label>
          <label className="form-group" htmlFor="password">
            <span className="label">Password</span>
            <input id="password" type="password" className="input" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" />
          </label>
          <button id="login-submit-btn" type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Signing in...</> : <>Sign in <ArrowRight aria-hidden="true" /></>}
          </button>
        </form>

        <p className="auth-switch">
          New here? <Link to="/register">Create a free account</Link>
        </p>
      </div>
    </div>
  );
}
