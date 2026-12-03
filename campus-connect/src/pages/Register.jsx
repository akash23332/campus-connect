import { lazy, Suspense, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const AuthScene = lazy(() => import('../three/AuthScene'));

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const passwordTooShort = password.length > 0 && password.length < 8;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter your name to continue.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await register(name.trim(), email.trim(), password);
      showToast('Account created', 'success');
      navigate('/');
    } catch (err) {
      const msg = err.message || 'Could not create your account.';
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
              Join the campus constellation.
            </h2>
            <p className="muted">
              Build your personal ticket wallet and keep track of every workshop and match.
            </p>
          </div>
        </div>

        <form className="glass-surface form-card" onSubmit={handleSubmit} noValidate>
          <div>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.5rem)' }}>Create account</h1>
            <p className="muted" style={{ marginTop: 6 }}>
              Sign up as a student in seconds.
            </p>
          </div>

          <div className="float-field">
            <input
              id="reg-name"
              type="text"
              className="float-input"
              placeholder=" "
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label className="float-label" htmlFor="reg-name">
              Full name
            </label>
          </div>

          <div className="float-field">
            <input
              id="reg-email"
              type="email"
              className="float-input"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label className="float-label" htmlFor="reg-email">
              Email address
            </label>
          </div>

          <div>
            <div className="float-field">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className="float-input"
                placeholder=" "
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <label className="float-label" htmlFor="reg-password">
                Password (min 8 characters)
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
            {passwordTooShort && (
              <p className="field-error">Use at least 8 characters ({password.length}/8).</p>
            )}
          </div>

          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Creating account…' : 'Create account'}
          </button>

          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 600 }}>
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
