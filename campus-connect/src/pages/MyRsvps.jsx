import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cancelRsvp, getEvents, getMyRsvps } from '../api';
import { useToast } from '../hooks/useToast';
import Ticket from '../components/Ticket';
import EmptyState from '../components/EmptyState';
import { TicketSkeleton } from '../components/Skeleton';

export default function MyRsvps() {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([getMyRsvps(), getEvents().catch(() => [])])
      .then(([rsvps, allEvents]) => {
        if (!active) return;
        const eventMap = new Map(
          Array.isArray(allEvents) ? allEvents.map((ev) => [ev.id, ev]) : []
        );
        const enriched = rsvps.map((r) => ({
          ...r,
          registered: eventMap.get(r.id)?.registered,
        }));
        setTickets(enriched);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load your RSVPs.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  async function handleCancel(eventId) {
    setBusyId(eventId);
    try {
      await cancelRsvp(eventId);
      setTickets((prev) => prev.filter((t) => t.id !== eventId));
      showToast('RSVP cancelled', 'success');
    } catch (err) {
      showToast(err.message || 'Could not cancel RSVP.', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="container">
      <div className="section-head">
        <div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>My ticket wallet</h1>
          <p className="lead" style={{ marginTop: 8 }}>
            Every seat you have reserved across campus, ready at the door.
          </p>
        </div>
        <Link to="/" className="btn btn-ghost">
          Browse more events
        </Link>
      </div>

      {loading ? (
        <div className="wallet-grid">
          <TicketSkeleton />
          <TicketSkeleton />
        </div>
      ) : error ? (
        <div className="glass-surface empty-state" role="alert">
          <h2>Could not load your tickets</h2>
          <p className="muted">{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setLoading(true);
              setError('');
              setReloadTick((t) => t + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          title="Your ticket wallet is empty"
          description="Reserve a seat at any upcoming hackathon, concert, or match to see your pass here."
          action={
            <Link to="/" className="btn btn-primary">
              Explore events
            </Link>
          }
        />
      ) : (
        <div className="wallet-grid">
          {tickets.map((event) => (
            <div key={event.id} style={{ width: '100%', maxWidth: 460, display: 'grid', gap: 12 }}>
              <Ticket event={event} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <Link to={`/events/${event.id}`} className="btn btn-ghost btn-sm">
                  View event details
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={busyId === event.id}
                  onClick={() => handleCancel(event.id)}
                >
                  {busyId === event.id ? 'Cancelling…' : 'Cancel RSVP'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
