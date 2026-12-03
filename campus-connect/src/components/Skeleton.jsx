export function EventGridSkeleton({ count = 6 }) {
  return (
    <div className="events-grid" aria-busy="true" aria-label="Loading events">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="tilt-card" style={{ minHeight: 220 }}>
          <div className="skeleton" style={{ height: 24, width: 88, borderRadius: 99 }} />
          <div className="skeleton" style={{ height: 28, width: '78%' }} />
          <div className="skeleton" style={{ height: 16, width: '55%' }} />
          <div className="skeleton" style={{ height: 8, width: '100%', marginTop: 8 }} />
          <div
            style={{
              marginTop: 'auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div className="skeleton" style={{ height: 16, width: 82 }} />
            <div className="skeleton" style={{ height: 36, width: 104, borderRadius: 99 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TicketSkeleton() {
  return (
    <div className="glass-surface" style={{ maxWidth: 460, padding: 28 }}>
      <div className="skeleton" style={{ height: 24, width: 92, borderRadius: 99, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 34, width: '80%', marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 18, width: '55%', marginBottom: 32 }} />
      <div className="skeleton" style={{ height: 74, width: '100%' }} />
    </div>
  );
}
