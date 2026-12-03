import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="container">
        <div className="glass-surface" style={{ padding: 32 }}>
          <div className="skeleton" style={{ height: 28, width: 220, marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 18, width: '60%' }} />
        </div>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role) {
    return (
      <main className="container">
        <div className="glass-surface empty-state" role="alert">
          <h2>Access restricted</h2>
          <p className="muted">
            You do not have permission to open this page. An administrator account is required.
          </p>
        </div>
      </main>
    );
  }
  return children;
}
