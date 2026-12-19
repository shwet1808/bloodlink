import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { useAuth } from '../auth/AuthContext';

export function NotFound() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-4">
      <div className="text-center" style={{ maxWidth: 400 }}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning-light text-warning mb-4" style={{ width: 80, height: 80 }}>
          <i className="bi bi-question-circle fs-1"></i>
        </div>
        <h1 className="display-1 fw-bold text-muted">404</h1>
        <h3 className="fw-bold mb-3">Page Not Found</h3>
        <p className="text-muted mb-4">The page you're looking for doesn't exist or has been moved.</p>
        <div className="d-flex gap-2 justify-content-center">
          <Link to={isAuthenticated ? '/' : '/login'} className="btn btn-primary">
            <i className="bi bi-house-door"></i> Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}