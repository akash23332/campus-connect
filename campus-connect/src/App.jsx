import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import Home from './pages/Home';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CursorGlow from './components/CursorGlow';
import PageTransition from './components/PageTransition';
import ProtectedRoute from './components/ProtectedRoute';
import useReducedMotion from './hooks/useReducedMotion';

const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const MyRsvps = lazy(() => import('./pages/MyRsvps'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Predict = lazy(() => import('./pages/Predict'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageFallback() {
  return (
    <main className="container">
      <div className="glass-surface" style={{ padding: 32 }}>
        <div className="skeleton" style={{ height: 32, width: '40%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 10 }} />
        <div className="skeleton" style={{ height: 18, width: '55%' }} />
      </div>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <CursorGlow />
      <Navbar />
      <div id="main-content" className="app-main">
        <Suspense fallback={<PageFallback />}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={
                  <PageTransition>
                    <Home />
                  </PageTransition>
                }
              />
              <Route
                path="/events/:id"
                element={
                  <PageTransition>
                    <EventDetails />
                  </PageTransition>
                }
              />
              <Route
                path="/create"
                element={
                  <ProtectedRoute role="admin">
                    <PageTransition>
                      <CreateEvent />
                    </PageTransition>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-rsvps"
                element={
                  <ProtectedRoute>
                    <PageTransition>
                      <MyRsvps />
                    </PageTransition>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <PageTransition>
                    <Login />
                  </PageTransition>
                }
              />
              <Route
                path="/register"
                element={
                  <PageTransition>
                    <Register />
                  </PageTransition>
                }
              />
              <Route
                path="/predict"
                element={
                  <PageTransition>
                    <Predict />
                  </PageTransition>
                }
              />
              <Route
                path="*"
                element={
                  <PageTransition>
                    <NotFound />
                  </PageTransition>
                }
              />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </div>
      <Footer />
    </div>
  );
}
