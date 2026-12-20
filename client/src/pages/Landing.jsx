import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';

export function Landing() {
  return (
    <div className="min-vh-100 d-flex flex-column">
      <header className="top-navbar">
        <Link to="/" className="sidebar-brand text-decoration-none">
          <i className="bi bi-droplet-fill"></i>
          <span>HemoLink</span>
        </Link>
        <div className="d-flex gap-2">
          <Link to="/login" className="btn btn-ghost">Login</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </header>

      <main className="flex-1 d-flex flex-column justify-content-center align-items-center px-4 py-5">
        <div className="text-center mb-5" style={{ maxWidth: 720 }}>
          <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-crimson-light text-crimson mb-4" style={{ width: 80, height: 80 }}>
            <i className="bi bi-droplet-fill" style={{ fontSize: '2.5rem' }}></i>
          </div>
          <h1 className="display-3 fw-bold mb-3" style={{ color: 'var(--ink)' }}>
            Connecting Blood Donors <br /> with Those in Need
          </h1>
          <p className="lead text-muted mb-4">
            HemoLink bridges the gap between blood donors, blood banks, and patients.
            Find donors, check real-time stock, and create requests — all in one platform.
          </p>
          <div className="d-flex gap-3 justify-content-center flex-wrap">
            <Link to="/register?role=donor" className="btn btn-primary btn-lg">
              <i className="bi bi-person-plus"></i> Register as Donor
            </Link>
            <Link to="/register?role=requester" className="btn btn-outline btn-lg">
              <i className="bi bi-hospital"></i> Register as Requester
            </Link>
          </div>
        </div>

        <div className="w-100" style={{ maxWidth: 1000 }}>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 p-4 text-center">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-crimson-light text-crimson mb-3" style={{ width: 60, height: 60 }}>
                  <i className="bi bi-search-heart fs-3"></i>
                </div>
                <h4>Find Donors</h4>
                <p className="text-muted">Search donors by blood group and city. View availability and eligibility instantly.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 p-4 text-center">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-teal-light text-teal mb-3" style={{ width: 60, height: 60 }}>
                  <i className="bi bi-droplet-half fs-3"></i>
                </div>
                <h4>Real-time Stock</h4>
                <p className="text-muted">Check blood availability across banks. Filter by blood group and location.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 p-4 text-center">
                <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-warning-light text-warning mb-3" style={{ width: 60, height: 60 }}>
                  <i className="bi bi-file-earmark-plus fs-3"></i>
                </div>
                <h4>Request Blood</h4>
                <p className="text-muted">Create urgent requests. Track status from pending to approved with timeline.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-muted border-top" style={{ borderColor: '#E2E8F0' }}>
        <p className="mb-0">&copy; 2025 HemoLink. Built for saving lives.</p>
      </footer>
    </div>
  );
}