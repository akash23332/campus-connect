import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { createEvent } from '../api';
import { useToast } from '../hooks/useToast';

const CATEGORIES = ['Tech', 'Cultural', 'Sports'];

export default function CreateEvent() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    title: '',
    club: '',
    category: 'Tech',
    date: '',
    seats: 50,
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function stepSeats(delta) {
    setForm((prev) => ({
      ...prev,
      seats: Math.max(1, (Number(prev.seats) || 0) + delta),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.club.trim() || !form.date || Number(form.seats) <= 0) {
      setError('Enter a title, club, valid date, and at least 1 seat.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await createEvent({
        title: form.title.trim(),
        club: form.club.trim(),
        category: form.category,
        date: form.date,
        seats: Number(form.seats),
      });
      showToast('Event published', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Could not create event.');
      setSaving(false);
    }
  }

  return (
    <main className="container">
      <Link to="/" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to events
      </Link>

      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', marginBottom: 8 }}>
          Publish a campus event
        </h1>
        <p className="muted" style={{ marginBottom: 24 }}>
          Create an upcoming hackathon, cultural night, or sports match for students to book.
        </p>

        <form className="glass-surface form-card" onSubmit={handleSubmit}>
          <div className="float-field">
            <input
              id="create-title"
              name="title"
              className="float-input"
              placeholder=" "
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <label className="float-label" htmlFor="create-title">
              Event title
            </label>
          </div>

          <div className="float-field">
            <input
              id="create-club"
              name="club"
              className="float-input"
              placeholder=" "
              value={form.club}
              onChange={(e) => setForm({ ...form, club: e.target.value })}
            />
            <label className="float-label" htmlFor="create-club">
              Host club or society
            </label>
          </div>

          <div>
            <span className="muted" style={{ display: 'block', fontSize: '0.84rem', marginBottom: 8 }}>
              Category
            </span>
            <div className="segmented-control" role="radiogroup" aria-label="Event category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="radio"
                  aria-checked={form.category === cat}
                  className={`segmented-btn${form.category === cat ? ' active' : ''}`}
                  onClick={() => setForm({ ...form, category: cat })}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="float-field">
            <input
              id="create-date"
              type="date"
              name="date"
              className="float-input"
              placeholder=" "
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
            <label className="float-label" htmlFor="create-date">
              Event date
            </label>
          </div>

          <div>
            <label
              htmlFor="create-seats"
              className="muted"
              style={{ display: 'block', fontSize: '0.84rem', marginBottom: 8 }}
            >
              Available seats
            </label>
            <div className="stepper">
              <button
                type="button"
                className="icon-btn"
                onClick={() => stepSeats(-10)}
                aria-label="Decrease seats by 10"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <input
                id="create-seats"
                type="number"
                min={1}
                className="stepper-input"
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: e.target.value })}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => stepSeats(10)}
                aria-label="Increase seats by 10"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Publishing event…' : 'Publish event'}
          </button>
        </form>
      </div>
    </main>
  );
}
