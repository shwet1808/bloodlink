import { useState } from 'react';
import { Link, useLocation, Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { DropdownButton, Dropdown } from 'react-bootstrap';

const navItems = {
  donor: [
    { path: '/donor', label: 'Dashboard', icon: 'bi-house-door' },
    { path: '/donor/donations', label: 'Donation History', icon: 'bi-heart-pulse' }
  ],
  requester: [
    { path: '/search-donors', label: 'Search Donors', icon: 'bi-search-heart' },
    { path: '/blood-stock', label: 'Blood Stock', icon: 'bi-droplet' },
    { path: '/request/new', label: 'New Request', icon: 'bi-plus-circle' },
    { path: '/requests', label: 'My Requests', icon: 'bi-file-earmark-text' }
  ],
  admin: [
    { path: '/admin', label: 'Dashboard', icon: 'bi-speedometer2' },
    { path: '/admin/banks', label: 'Blood Banks', icon: 'bi-building' },
    { path: '/admin/stock', label: 'Blood Stock', icon: 'bi-droplet-half' },
    { path: '/admin/donations', label: 'Donations', icon: 'bi-heart' },
    { path: '/admin/requests', label: 'Requests', icon: 'bi-clipboard-check' }
  ]
};

export function Layout() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <Outlet />;
  }

  const roleNavItems = navItems[user.role] || [];
  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));

  return (
    <>
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="sidebar-brand">
            <i className="bi bi-droplet-fill"></i>
            <span>HemoLink</span>
          </Link>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-title">Navigation</div>
            {roleNavItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>
        <div className="sidebar-footer">
          <div className="d-flex align-items-center gap-2 px-2 py-1">
            <div className="rounded-circle bg-crimson d-flex align-items-center justify-content-center" style={{ width: 32, height: 32 }}>
              <i className="bi bi-person-fill text-white"></i>
            </div>
            <div className="flex-1 min-w-0">
              <div className="fw-medium text-truncate">{user.name}</div>
              <small className="text-muted text-capitalize">{user.role}</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-navbar">
          <div className="d-flex align-items-center gap-3">
            <button
              className="btn btn-ghost d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Toggle menu"
            >
              <i className="bi bi-list fs-5"></i>
            </button>
            <h4 className="mb-0 fw-bold" style={{ color: 'var(--ink)' }}>HemoLink</h4>
          </div>
          <div className="d-flex align-items-center gap-2">
            <DropdownButton
              variant="ghost"
              id="user-dropdown"
              title={<span className="d-none d-md-inline fw-medium">{user.name}</span>}
            >
              <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
            </DropdownButton>
          </div>
        </header>
        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </>
  );
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="d-flex align-items-center justify-content-center vh-100"><div className="spinner-border text-crimson" role="status"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children || <Outlet />;
}