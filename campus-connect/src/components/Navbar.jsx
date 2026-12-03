import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import ThemeToggle from './ThemeToggle';
import useReducedMotion from '../hooks/useReducedMotion';

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'CC';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navClass = ({ isActive }) => `nav-pill${isActive ? ' active' : ''}`;

  const closeMobile = () => setMobileOpen(false);

  return (
    <>
      <header className={`navbar${scrolled ? ' scrolled' : ''}`}>
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={closeMobile}>
            <svg
              className="brand-star"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
            </svg>
            <span>CampusConnect</span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end className={navClass}>
              Events
            </NavLink>
            <NavLink to="/predict" className={navClass}>
              Placement Predictor
            </NavLink>
            {user && (
              <NavLink to="/my-rsvps" className={navClass}>
                My RSVPs
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/create" className={navClass}>
                Create Event
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            <ThemeToggle />

            <div className="nav-desktop-auth" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {user ? (
                <div className="user-chip">
                  <span className="user-avatar" aria-hidden="true">
                    {getInitials(user.name)}
                  </span>
                  <span className="user-name">{user.name}</span>
                  <span className="role-badge">{user.role}</span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={logout}
                  >
                    Log out
                  </button>
                </div>
              ) : (
                <>
                  <Link to="/login" className="btn btn-primary btn-sm">
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-ghost btn-sm">
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className="mobile-drawer"
            aria-label="Mobile navigation"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            <NavLink to="/" end className={navClass} onClick={closeMobile}>
              Events
            </NavLink>
            <NavLink to="/predict" className={navClass} onClick={closeMobile}>
              Placement Predictor
            </NavLink>
            {user && (
              <NavLink to="/my-rsvps" className={navClass} onClick={closeMobile}>
                My RSVPs
              </NavLink>
            )}
            {user?.role === 'admin' && (
              <NavLink to="/create" className={navClass} onClick={closeMobile}>
                Create Event
              </NavLink>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, paddingTop: 8, borderTop: '1px solid var(--line)' }}>
              {user ? (
                <>
                  <div className="user-chip">
                    <span className="user-avatar" aria-hidden="true">{getInitials(user.name)}</span>
                    <span className="user-name">{user.name}</span>
                    <span className="role-badge">{user.role}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      logout();
                      closeMobile();
                    }}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-primary btn-sm" onClick={closeMobile}>
                    Log in
                  </Link>
                  <Link to="/register" className="btn btn-ghost btn-sm" onClick={closeMobile}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
