import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { useAuth } from '../auth/AuthContext';

export function Unauthorized() {
  const { user, logout } = useAuth();

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-4">
      <div className="text-center" style={{ maxWidth: 400 }}>
        <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-danger-light text-danger mb-4" style={{ width: 80, height: 80 }}>
          <i className="bi bi-shield-exclamation fs-1"></i>
        </div>
        <h1 className="display-4 fw-bold mb-3">Access Denied</h1>
        <p className="lead text-muted mb-4">
          You don't have permission to access this page.
          {user ? ` Your role: <strong className="text-capitalize">${user.role}</strong>` : ' Please log in.'}
        </p>
        <div className="d-flex gap-2 justify-content-center flex-wrap">
          {user ? (
            <>
              <Button variant="primary" onClick={() => window.history.back()}>
                <i className="bi bi-arrow-left"></i> Go Back
              </Button>
              <Button variant="outline-secondary" onClick={logout}>
                <i className="bi bi-box-arrow-right"></i> Logout
              </Button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary">
              <i className="bi bi-box-arrow-in-right"></i> Login
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}