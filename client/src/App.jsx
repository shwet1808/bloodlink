import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { Layout, ProtectedRoute } from './components/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { DonorDashboard } from './pages/DonorDashboard';
import { DonationHistory } from './pages/DonationHistory';
import { SearchDonors } from './pages/SearchDonors';
import { BloodStock } from './pages/BloodStock';
import { NewRequest } from './pages/NewRequest';
import { MyRequests } from './pages/MyRequests';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminBanks } from './pages/AdminBanks';
import { AdminStock } from './pages/AdminStock';
import { AdminDonations } from './pages/AdminDonations';
import { AdminRequests } from './pages/AdminRequests';
import { Unauthorized } from './pages/Unauthorized';
import { NotFound } from './pages/NotFound';

// Returns the default dashboard path for a given user role.
function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'donor') return '/donor';
  if (role === 'requester') return '/search-donors';
  return '/';
}

// Redirects authenticated users away from public landing and auth pages.
function PublicRoute({ children }) {
  const { loading, isAuthenticated, user } = useAuth();
  if (loading) return <div className="d-flex align-items-center justify-content-center vh-100"><div className="spinner-border text-crimson" role="status"></div></div>;
  if (isAuthenticated) return <Navigate to={roleHome(user?.role)} replace />;
  return children;
}

// Defines all public and role-protected application routes.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<Layout />}>
        <Route element={<ProtectedRoute allowedRoles={['donor']} />}>
          <Route path="donor" element={<DonorDashboard />} />
          <Route path="donor/donations" element={<DonationHistory />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['requester']} />}>
          <Route path="search-donors" element={<SearchDonors />} />
          <Route path="blood-stock" element={<BloodStock />} />
          <Route path="request/new" element={<NewRequest />} />
          <Route path="requests" element={<MyRequests />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/banks" element={<AdminBanks />} />
          <Route path="admin/stock" element={<AdminStock />} />
          <Route path="admin/donations" element={<AdminDonations />} />
          <Route path="admin/requests" element={<AdminRequests />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}