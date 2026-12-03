import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Edit3, Trash2, Users } from 'lucide-react';
import {
  cancelRsvp,
  deleteEvent,
  getEvent,
  getMyRsvps,
  rsvpEvent,
  updateEvent,
} from '../api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import Ticket from '../components/Ticket';
import Modal from '../components/Modal';
import { TicketSkeleton } from '../components/Skeleton';

const CATEGORIES = ['Tech', 'Cultural', 'Sports'];

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [isRegistered, setIsRegistered] = useState(false);
  const [rsvpBusy, setRsvpBusy] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    club: '',
    category: 'Tech',
    date: '',
    seats: 10,
  });
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getEvent(id)
      .then((data) => {
        if (!active) return;
        setEvent(data);
        setEditForm({
          title: data.title,
          club: data.club,
          category: data.category,
          date: data.date,
          seats: data.seats,
        });
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load event details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reloadTick]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    getMyRsvps()
      .then((rows) => {
        if (active) {
          setIsRegistered(rows.some((r) => String(r.id) === String(id)));
        }
      })
      .catch(() => {
        // ignore background sync errors
      });
    return () => {
      active = false;
    };
  }, [user, id]);

  async function handleRsvpToggle() {
    if (!event) return;
    setRsvpBusy(true);
    try {
      const updated = isRegistered
        ? await cancelRsvp(event.id)
        : await rsvpEvent(event.id);
      setEvent(updated);
      setIsRegistered(!isRegistered);
      showToast(isRegistered ? 'RSVP cancelled' : 'RSVP confirmed', 'success');
    } catch (err) {
      showToast(err.message || 'Could not update RSVP.', 'error');
    } finally {
      setRsvpBusy(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editForm.title.trim() || !editForm.club.trim() || !editForm.date || Number(editForm.seats) <= 0) {
      setEditError('Please complete all fields with at least 1 seat.');
      return;
    }
    setEditSaving(true);
    setEditError('');
    try {
      const updated = await updateEvent(id, {
        ...editForm,
        seats: Number(editForm.seats),
      });
      setEvent(updated);
      setEditOpen(false);
      showToast('Event updated', 'success');
    } catch (err) {
      setEditError(err.message || 'Could not save event changes.');
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    setDeleting(true);
    try {
      await deleteEvent(id);
      showToast('Event deleted', 'success');
      navigate('/');
    } catch (err) {
      showToast(err.message || 'Could not delete event.', 'error');
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <main className="container">
        <TicketSkeleton />
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="container">
        <div className="glass-surface empty-state" role="alert">
          <h2>Event unavailable</h2>
          <p className="muted">{error || 'This event could not be found.'}</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
            <Link to="/" className="btn btn-ghost">
              Back to events
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const seatsLeft = Math.max(0, event.seats - event.registered);

  return (
    <main className="container">
      <Link to="/" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to events
      </Link>

      <div className="details-layout">
        <Ticket event={event} />

        <section className="glass-surface details-panel">
          <div>
            <p className="muted" style={{ fontSize: '0.84rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Event pass
            </p>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginTop: 6 }}>
              {event.title}
            </h1>
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            <p className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={17} color="var(--gold)" aria-hidden="true" />
              Organised by <strong style={{ color: 'var(--text)' }}>{event.club}</strong>
            </p>
            <p className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={17} color="var(--gold)" aria-hidden="true" />
              Scheduled for <strong style={{ color: 'var(--text)' }}>{event.date}</strong>
            </p>
            <p className="muted">
              {seatsLeft > 0
                ? `${seatsLeft} seats remaining out of ${event.seats}.`
                : `All ${event.seats} seats are currently booked.`}
            </p>
          </div>

          <div className="details-actions">
            {user ? (
              <button
                type="button"
                className={`btn ${isRegistered ? 'btn-danger' : 'btn-primary'}`}
                disabled={rsvpBusy || (seatsLeft <= 0 && !isRegistered)}
                onClick={handleRsvpToggle}
              >
                {rsvpBusy
                  ? 'Updating…'
                  : isRegistered
                  ? 'Cancel RSVP'
                  : seatsLeft > 0
                  ? 'Reserve my seat'
                  : 'Sold out'}
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Log in to RSVP
              </Link>
            )}

            {user?.role === 'admin' && (
              <>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setEditForm({
                      title: event.title,
                      club: event.club,
                      category: event.category,
                      date: event.date,
                      seats: event.seats,
                    });
                    setEditError('');
                    setEditOpen(true);
                  }}
                >
                  <Edit3 size={16} aria-hidden="true" />
                  Edit event
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete event
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit event">
        <form onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 16 }}>
          <div className="float-field">
            <input
              id="edit-title"
              className="float-input"
              placeholder=" "
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            />
            <label className="float-label" htmlFor="edit-title">
              Event title
            </label>
          </div>

          <div className="float-field">
            <input
              id="edit-club"
              className="float-input"
              placeholder=" "
              value={editForm.club}
              onChange={(e) => setEditForm({ ...editForm, club: e.target.value })}
            />
            <label className="float-label" htmlFor="edit-club">
              Organising club
            </label>
          </div>

          <div>
            <span className="muted" style={{ display: 'block', fontSize: '0.84rem', marginBottom: 6 }}>
              Category
            </span>
            <div className="segmented-control" role="radiogroup" aria-label="Category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={editForm.category === cat}
                  className={`segmented-btn${editForm.category === cat ? ' active' : ''}`}
                  onClick={() => setEditForm({ ...editForm, category: cat })}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="float-field">
            <input
              id="edit-date"
              type="date"
              className="float-input"
              placeholder=" "
              value={editForm.date}
              onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
            />
            <label className="float-label" htmlFor="edit-date">
              Event date
            </label>
          </div>

          <div className="float-field">
            <input
              id="edit-seats"
              type="number"
              min={1}
              className="float-input"
              placeholder=" "
              value={editForm.seats}
              onChange={(e) => setEditForm({ ...editForm, seats: e.target.value })}
            />
            <label className="float-label" htmlFor="edit-seats">
              Total seats
            </label>
          </div>

          {editError && (
            <p role="alert" className="field-error">
              {editError}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={editSaving}>
              {editSaving ? 'Saving changes…' : 'Save changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete this event?">
        <p className="muted" style={{ marginBottom: 20 }}>
          This permanently removes <strong>{event.title}</strong> and cancels all student RSVPs for it.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-ghost" onClick={() => setDeleteOpen(false)}>
            Keep event
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={deleting}
            onClick={handleDeleteConfirm}
          >
            {deleting ? 'Deleting…' : 'Confirm delete'}
          </button>
        </div>
      </Modal>
    </main>
  );
}
