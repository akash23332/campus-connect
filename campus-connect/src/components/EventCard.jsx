import { useState } from 'react';
import { Link } from 'react-router-dom';
import TiltCard from './TiltCard';
import SeatMeter from './SeatMeter';
import useReducedMotion from '../hooks/useReducedMotion';

const CATEGORY_VARS = {
  Tech: { color: 'var(--cat-tech)', ink: 'var(--cat-tech-ink)' },
  Cultural: { color: 'var(--cat-cultural)', ink: 'var(--cat-cultural-ink)' },
  Sports: { color: 'var(--cat-sports)', ink: 'var(--cat-sports-ink)' },
};

const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  return {
    tx: `${Math.round(Math.cos(angle) * 46)}px`,
    ty: `${Math.round(Math.sin(angle) * 46)}px`,
  };
});

export default function EventCard({ event, isRegistered, isLoggedIn, pending, onToggle }) {
  const reduced = useReducedMotion();
  const [burstKey, setBurstKey] = useState(0);

  const seatsLeft = Math.max(0, event.seats - event.registered);
  const palette = CATEGORY_VARS[event.category] || {
    color: 'var(--gold)',
    ink: 'var(--gold)',
  };

  function handleClick() {
    if (!isRegistered && !reduced) {
      setBurstKey((k) => k + 1);
    }
    onToggle(event);
  }

  return (
    <TiltCard
      style={{
        '--accent-color': palette.color,
        '--accent-ink': palette.ink,
      }}
    >
      <div className="tilt-layer-badge">
        <span className="cat-badge">
          <span className="cat-dot" aria-hidden="true" />
          {event.category}
        </span>
      </div>

      <h3 className="event-card-title tilt-layer-title">
        <Link to={`/events/${event.id}`}>{event.title}</Link>
      </h3>

      <p className="event-meta">
        {event.club} · {event.date}
      </p>

      <SeatMeter
        registered={event.registered}
        seats={event.seats}
        accentColor={palette.color}
      />

      <div className="event-card-footer">
        <span className={`seats-left${seatsLeft === 0 ? ' sold-out' : ''}`}>
          {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
        </span>

        {isLoggedIn ? (
          <span className="rsvp-btn-wrap">
            {burstKey > 0 && !reduced && (
              <span key={burstKey} className="spark-burst" aria-hidden="true">
                {SPARKS.map((s, idx) => (
                  <span
                    key={idx}
                    className="spark-dot"
                    style={{ '--tx': s.tx, '--ty': s.ty }}
                  />
                ))}
              </span>
            )}
            <button
              type="button"
              className={`btn btn-sm ${isRegistered ? 'rsvp-btn-going' : 'btn-ghost'}`}
              disabled={pending || (seatsLeft <= 0 && !isRegistered)}
              onClick={handleClick}
              aria-pressed={isRegistered}
            >
              {isRegistered ? (
                <>
                  <span className="label-default">✓ Going</span>
                  <span className="label-hover">Cancel</span>
                </>
              ) : (
                <span>RSVP</span>
              )}
            </button>
          </span>
        ) : (
          <Link to="/login" className="btn btn-ghost btn-sm">
            Log in to RSVP
          </Link>
        )}
      </div>
    </TiltCard>
  );
}
