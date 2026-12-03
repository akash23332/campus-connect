export default function EmptyState({ title, description, action }) {
  return (
    <div className="glass-surface empty-state">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" stroke="var(--gold)" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="32" cy="32" r="10" stroke="var(--glow)" strokeWidth="1.5" />
        <circle cx="49" cy="17" r="3" fill="var(--cat-tech)" />
      </svg>
      <h3 style={{ fontSize: '1.45rem' }}>{title}</h3>
      <p className="muted" style={{ maxWidth: '40ch' }}>
        {description}
      </p>
      {action}
    </div>
  );
}
