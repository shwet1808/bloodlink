import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge } from 'react-bootstrap';
import { donorApi } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { formatDate, getEligibility } from '../utils/format';

export function DonorDashboard() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState('Available');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await donorApi.getMe();
      setProfile(data.data);
      setAvailability(data.data.availability);
    } catch (err) {
      showToast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilityChange = async (newAvailability) => {
    try {
      await donorApi.updateMe({ availability: newAvailability });
      setAvailability(newAvailability);
      updateUser({ ...user, availability: newAvailability });
      showToast(`Availability updated to ${newAvailability}`, 'success');
    } catch (err) {
      setAvailability(availability);
      showToast('Failed to update availability', 'error');
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center vh-100">
        <div className="spinner-border text-crimson" role="status" style={{ width: 48, height: 48 }}></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <EmptyState
        icon="bi-person-dash"
        title="Donor Profile Not Found"
        description="Your donor profile could not be loaded. Please contact support."
      />
    );
  }

  const eligibility = getEligibility(profile.last_donation_date);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Donor Dashboard</h1>
          <p className="page-subtitle">Manage your profile and track your donations</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/donor/donations" className="btn btn-outline">
            <i className="bi bi-heart-pulse"></i> Donation History
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard
          title="Blood Group"
          value={<BloodGroupBadge bloodGroup={profile.blood_group} size="lg" />}
          icon="bi-droplet-fill"
          iconBg="bg-crimson-light text-crimson"
        />
        <StatCard
          title="Eligibility"
          value={<Badge className={`fs-6 ${eligibility.variant === 'success' ? 'bg-success' : 'bg-warning'}`}>{eligibility.label}</Badge>}
          icon={eligibility.eligible ? 'bi-check-circle-fill' : 'bi-clock-history'}
          iconBg={eligibility.eligible ? 'bg-success-light text-success' : 'bg-warning-light text-warning'}
        />
        <StatCard
          title="Availability"
          value={<Badge className={`fs-6 ${availability === 'Available' ? 'bg-success' : 'bg-secondary'}`}>{availability}</Badge>}
          icon="bi-toggle-on"
          iconBg="bg-teal-light text-teal"
        />
        <StatCard
          title="Last Donation"
          value={profile.last_donation_date ? formatDate(profile.last_donation_date) : 'Never'}
          icon="bi-calendar-heart"
          iconBg="bg-info-light text-info"
        />
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <Card>
            <Card.Header>Profile Information</Card.Header>
            <Card.Body>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Full Name</label>
                  <p className="fw-medium">{profile.name}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Email</label>
                  <p className="fw-medium">{profile.email}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Phone</label>
                  <p className="fw-medium">{profile.phone}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <p className="fw-medium">{profile.city}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Age</label>
                  <p className="fw-medium">{profile.age}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Gender</label>
                  <p className="fw-medium">{profile.gender}</p>
                </div>
                <div className="col-md-6">
                  <label className="form-label">Blood Group</label>
                  <BloodGroupBadge bloodGroup={profile.blood_group} size="lg" />
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="col-lg-5">
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>Availability</span>
            </Card.Header>
            <Card.Body>
              <p className="text-muted mb-4">Toggle your availability to let blood banks know when you can donate.</p>
              <div className="d-flex gap-2">
                <Button
                  variant={availability === 'Available' ? 'success' : 'outline-secondary'}
                  className="flex-fill"
                  onClick={() => handleAvailabilityChange('Available')}
                >
                  <i className="bi bi-check-circle me-1"></i> Available
                </Button>
                <Button
                  variant={availability === 'Unavailable' ? 'secondary' : 'outline-secondary'}
                  className="flex-fill"
                  onClick={() => handleAvailabilityChange('Unavailable')}
                >
                  <i className="bi bi-x-circle me-1"></i> Unavailable
                </Button>
              </div>
              <div className="mt-3 p-3 rounded" style={{ background: 'var(--muted-light)' }}>
                <small className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  {availability === 'Available'
                    ? 'You are visible to blood banks and requesters searching for donors.'
                    : 'You will not appear in donor searches until you set yourself as available.'}
                </small>
              </div>
            </Card.Body>
          </Card>

          <Card className="mt-3">
            <Card.Header>Eligibility Status</Card.Header>
            <Card.Body>
              <div className="d-flex align-items-center gap-3">
                <div className={`rounded-circle d-flex align-items-center justify-content-center ${eligibility.variant === 'success' ? 'bg-success-light text-success' : 'bg-warning-light text-warning'}`} style={{ width: 56, height: 56 }}>
                  <i className={`bi ${eligibility.eligible ? 'bi-check-circle-fill' : 'bi-clock-history'} fs-3`}></i>
                </div>
                <div>
                  <h5 className="mb-1">{eligibility.label}</h5>
                  <small className="text-muted">
                    {eligibility.daysSince !== null
                      ? `Last donation was ${eligibility.daysSince} days ago. Minimum 90 days gap required.`
                      : 'You have never donated before. You are eligible to donate.'}
                  </small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}