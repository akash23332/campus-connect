import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="container">
      <div className="glass-surface empty-state" style={{ maxWidth: 560, margin: '48px auto' }}>
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
          <circle cx="36" cy="36" r="28" stroke="var(--gold)" strokeWidth="1.5" strokeDasharray="5 5" />
          <path
            d="M36 16L39.2 32.8L56 36L39.2 39.2L36 56L32.8 39.2L16 36L32.8 32.8L36 16Z"
            fill="var(--glow)"
            fillOpacity="0.25"
            stroke="var(--gold)"
            strokeWidth="1.5"
          />
        </svg>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Page not found</h1>
        <p className="muted" style={{ maxWidth: '38ch' }}>
          This corner of the observatory is empty. Return to campus events to find what is happening next.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to events
        </Link>
      </div>
    </main>
  );
}
