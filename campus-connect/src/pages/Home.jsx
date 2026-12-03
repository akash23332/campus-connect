import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutGrid, Orbit, Search, Sparkles } from 'lucide-react';
import { cancelRsvp, getEvents, getMyRsvps, rsvpEvent } from '../api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import useDebounce from '../hooks/useDebounce';
import useWebGL from '../three/useWebGL';
import StatCard from '../components/StatCard';
import EventCard from '../components/EventCard';
import { EventGridSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

const HeroScene = lazy(() => import('../three/HeroScene'));
const EventOrbit = lazy(() => import('../three/EventOrbit'));

const CATEGORIES = ['All', 'Tech', 'Cultural', 'Sports'];
const PAGE_LIMIT = 6;

const HERO_LINES = [
  { text: 'Every moment', accent: false },
  { text: 'on campus,', accent: true },
  { text: 'within reach.', accent: false },
];

export default function Home() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { canRender3D, isMobile, reduced } = useWebGL();
  const [viewMode, setViewMode] = useState('grid');

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [registeredIds, setRegisteredIds] = useState([]);
  const [pendingIds, setPendingIds] = useState({});

  const tabsRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 4, width: 0 });
  const eventsSectionRef = useRef(null);

  const updateIndicator = useCallback(() => {
    const container = tabsRef.current;
    const activeEl = tabRefs.current[category];
    if (!container || !activeEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    });
  }, [category]);

  useLayoutEffect(() => {
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [updateIndicator]);

  useEffect(() => {
    let active = true;
    getEvents({
      category,
      q: debouncedSearch,
      page: 1,
      limit: PAGE_LIMIT,
    })
      .then(({ items, total: count }) => {
        if (!active) return;
        setTotal(count);
        setEvents(items);
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load campus events.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, debouncedSearch, reloadTick]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    getMyRsvps()
      .then((rows) => {
        if (active) setRegisteredIds(rows.map((r) => r.id));
      })
      .catch(() => {
        // ignore silent background sync failures
      });
    return () => {
      active = false;
    };
  }, [user]);

  const effectiveRegisteredIds = user ? registeredIds : [];

  function handleCategorySelect(cat) {
    if (cat === category) return;
    setLoading(true);
    setError('');
    setCategory(cat);
    setPage(1);
  }

  function handleSearchChange(e) {
    setLoading(true);
    setError('');
    setSearch(e.target.value);
    setPage(1);
  }

  function handleRetry() {
    setLoading(true);
    setError('');
    setReloadTick((t) => t + 1);
  }

  async function handleLoadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const { items, total: count } = await getEvents({
        category,
        q: debouncedSearch,
        page: nextPage,
        limit: PAGE_LIMIT,
      });
      setPage(nextPage);
      setTotal(count);
      setEvents((prev) => [...prev, ...items]);
    } catch (err) {
      showToast(err.message || 'Could not load more events.', 'error');
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleToggleRsvp(event) {
    const wasRegistered = effectiveRegisteredIds.includes(event.id);
    const prevEvents = events;
    const prevRegistered = effectiveRegisteredIds;

    setPendingIds((prev) => ({ ...prev, [event.id]: true }));
    setRegisteredIds((prev) =>
      wasRegistered ? prev.filter((id) => id !== event.id) : [...prev, event.id]
    );
    setEvents((prev) =>
      prev.map((item) =>
        item.id === event.id
          ? {
              ...item,
              registered: Math.max(
                0,
                Math.min(item.seats, item.registered + (wasRegistered ? -1 : 1))
              ),
            }
          : item
      )
    );

    try {
      const updated = wasRegistered
        ? await cancelRsvp(event.id)
        : await rsvpEvent(event.id);

      setEvents((prev) => prev.map((item) => (item.id === event.id ? updated : item)));
      showToast(wasRegistered ? 'RSVP cancelled' : 'RSVP confirmed', 'success');
    } catch (err) {
      setEvents(prevEvents);
      setRegisteredIds(prevRegistered);
      showToast(err.message || 'Could not update your RSVP. Please try again.', 'error');
    } finally {
      setPendingIds((prev) => ({ ...prev, [event.id]: false }));
    }
  }

  function scrollToEvents() {
    eventsSectionRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
    });
  }

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-canvas-wrap" aria-hidden="true">
          <Suspense fallback={<div className="hero-fallback" />}>
            <HeroScene />
          </Suspense>
        </div>

        <div className="hero-scrim">
          <div className="hero-content">
            <span className="hero-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              Campus Observatory · Fall &amp; Winter 2026
            </span>

            <h1 className="hero-title">
              {HERO_LINES.map((line, index) => (
                <span className="hero-line" key={line.text}>
                  <motion.span
                    className={`hero-line-inner${line.accent ? ' hero-line-accent' : ''}`}
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: 0.9,
                            delay: index * 0.15,
                            ease: [0.2, 0.8, 0.2, 1],
                          }
                    }
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            <p className="hero-sub">
              Find the hackathons, festivals and matches happening around you. Book a seat in one tap, then see how ready you are for placements.
            </p>

            <div className="hero-ctas">
              <button type="button" className="btn btn-primary" onClick={scrollToEvents}>
                Explore events
              </button>
              <Link to="/predict" className="btn btn-ghost">
                Predict my placement
              </Link>
            </div>
          </div>
        </div>

        <span className="hero-hint" aria-hidden="true">
          Move your pointer to tilt the sky
        </span>
      </section>

      {/* Events Section */}
      <section ref={eventsSectionRef} className="container" id="events">
        <div className="section-head">
          <div>
            <h2 className="section-title">Happening soon</h2>
            <p className="lead" style={{ marginTop: 8 }}>
              Seats fill up fast. Tap RSVP to hold yours.
            </p>
          </div>
          {canRender3D && !isMobile && (
            <div className="segmented-control" role="group" aria-label="Events layout view" style={{ width: 'auto' }}>
              <button
                type="button"
                className={`segmented-btn${viewMode === 'grid' ? ' active' : ''}`}
                onClick={() => setViewMode('grid')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <LayoutGrid size={15} aria-hidden="true" />
                Grid view
              </button>
              <button
                type="button"
                className={`segmented-btn${viewMode === 'orbit' ? ' active' : ''}`}
                onClick={() => setViewMode('orbit')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Orbit size={15} aria-hidden="true" />
                Orbit view
              </button>
            </div>
          )}
        </div>

        <div className="stats-grid">
          <StatCard label="Total events" value={total} />
          <StatCard label="Showing" value={events.length} />
          <StatCard label="My RSVPs" value={effectiveRegisteredIds.length} />
        </div>

        <div className="controls-bar">
          <div className="search-wrap">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder="Search events…"
              value={search}
              onChange={handleSearchChange}
              aria-label="Search events"
            />
          </div>

          <div
            ref={tabsRef}
            className="category-tabs"
            role="tablist"
            aria-label="Filter events by category"
          >
            <span
              className="category-pill-indicator"
              aria-hidden="true"
              style={{ left: indicator.left, width: indicator.width }}
            />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                ref={(el) => {
                  tabRefs.current[cat] = el;
                }}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`category-tab${category === cat ? ' active' : ''}`}
                onClick={() => handleCategorySelect(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <EventGridSkeleton count={6} />
        ) : error ? (
          <div className="glass-surface empty-state" role="alert">
            <h3>Could not load events</h3>
            <p className="muted">{error}</p>
            <button type="button" className="btn btn-primary" onClick={handleRetry}>
              Retry loading events
            </button>
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="No matching events"
            description="Try clearing your search term or switching back to all categories."
            action={
              (search || category !== 'All') && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setLoading(true);
                    setSearch('');
                    setCategory('All');
                    setPage(1);
                  }}
                >
                  Reset filters
                </button>
              )
            }
          />
        ) : (
          <>
            {viewMode === 'orbit' && canRender3D && !isMobile ? (
              <Suspense fallback={<EventGridSkeleton count={3} />}>
                <EventOrbit events={events} />
              </Suspense>
            ) : (
              <div className="events-grid">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    isRegistered={effectiveRegisteredIds.includes(event.id)}
                    isLoggedIn={Boolean(user)}
                    pending={Boolean(pendingIds[event.id])}
                    onToggle={handleToggleRsvp}
                  />
                ))}
              </div>
            )}

            {events.length < total && (
              <div className="pagination-bar">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore
                    ? 'Loading more…'
                    : `Load more events (${events.length} of ${total})`}
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
