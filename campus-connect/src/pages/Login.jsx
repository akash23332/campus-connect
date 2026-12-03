import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const AuthScene = lazy(() => import('../three/AuthScene'));

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await login(email.trim(), password);
      showToast('Logged in', 'success');
      navigate('/');
    } catch (err) {
      const msg = err.message || 'Could not log in. Check your credentials.';
      setError(msg);
      showToast(msg, 'error');
      setSaving(false);
    }
  }

  return (
    <main className="container">
      <div className="split-page">
        <div className="auth-visual">
          <Suspense fallback={null}>
            <AuthScene />
          </Suspense>
          <div className="auth-visual-caption">
            <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', marginBottom: 8 }}>
              Step back into the observatory.
            </h2>
            <p className="muted">
              Track your saved tickets, reserve seats in one tap, and explore campus clubs.
            </p>
          </div>
        </div>

        <form className="glass-surface form-card" onSubmit={handleSubmit} noValidate>
          <div>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.5rem)' }}>Log in</h1>
            <p className="muted" style={{ marginTop: 6 }}>
              Sign in with your CampusConnect email and password.
            </p>
          </div>

          <div className="float-field">
            <input
              id="login-email"
              type="email"
              className="float-input"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="float-label" htmlFor="login-email">
              Email address
            </label>
          </div>

          <div className="float-field">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="float-input"
              placeholder=" "
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label className="float-label" htmlFor="login-password">
              Password
            </label>
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>

          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Logging in…' : 'Log in'}
          </button>

          <p className="muted" style={{ fontSize: '0.9rem' }}>
            New to CampusConnect?{' '}
            <Link to="/register" style={{ color: 'var(--gold)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
