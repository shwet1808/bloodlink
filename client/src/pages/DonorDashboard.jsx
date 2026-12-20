import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge, Table, Form, Modal } from 'react-bootstrap';
import { donorApi } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/EmptyState';
import { formatDate, getEligibility, BLOOD_GROUPS } from '../utils/format';

// Displays donor profile, availability controls, 90-day eligibility, and matching blood requests.
export function DonorDashboard() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [matchingRequests, setMatchingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState('Available');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ phone: '', city: '', age: '', gender: '', blood_group: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadDashboard();
  }, []);

  // Loads donor profile and pending blood requests matching blood group or city.
  const loadDashboard = async () => {
    try {
      const [profileRes, matchRes] = await Promise.all([
        donorApi.getMe(),
        donorApi.getMatchingRequests()
      ]);
      const prof = profileRes.data.data;
      setProfile(prof);
      setAvailability(prof.availability);
      setEditForm({
        phone: prof.phone || '',
        city: prof.city || '',
        age: prof.age || '',
        gender: prof.gender || '',
        blood_group: prof.blood_group || ''
      });
      setMatchingRequests(matchRes.data.data || []);
    } catch (err) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Updates donor availability status immediately.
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

  // Saves edited donor profile fields and refreshes matching requests.
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await donorApi.updateMe({
        phone: editForm.phone,
        city: editForm.city,
        age: Number(editForm.age),
        gender: editForm.gender,
        blood_group: editForm.blood_group
      });
      showToast('Profile updated successfully', 'success');
      setShowEditModal(false);
      await loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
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
          <p className="page-subtitle">Manage your profile, eligibility, and matching blood requests</p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={() => setShowEditModal(true)}>
            <i className="bi bi-pencil-square me-1"></i> Edit Profile
          </Button>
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
          title="90-Day Eligibility"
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
            <Card.Header className="d-flex justify-content-between align-items-center">
              <span>Profile Information</span>
              <Button size="sm" variant="outline-primary" onClick={() => setShowEditModal(true)}>Edit</Button>
            </Card.Header>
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

      <Card className="mt-4">
        <Card.Header className="d-flex justify-content-between align-items-center">
          <span>Requesters Needing Blood (Matching {profile.blood_group} or {profile.city})</span>
          <Badge bg="danger">{matchingRequests.length} Pending</Badge>
        </Card.Header>
        {matchingRequests.length === 0 ? (
          <Card.Body className="text-center text-muted py-4">
            No pending blood requests currently match your blood group or city.
          </Card.Body>
        ) : (
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Hospital</th>
                  <th>City</th>
                  <th>Required By</th>
                  <th>Requester Contact</th>
                  <th>Match</th>
                </tr>
              </thead>
              <tbody>
                {matchingRequests.map(req => (
                  <tr key={req.request_id}>
                    <td className="fw-medium">{req.patient_name}</td>
                    <td><BloodGroupBadge bloodGroup={req.blood_group} /></td>
                    <td>{req.units_needed}</td>
                    <td>{req.hospital_name}</td>
                    <td>{req.city}</td>
                    <td>{formatDate(req.required_date)}</td>
                    <td>
                      <div className="small">
                        <div className="fw-medium">{req.requester_name}</div>
                        <div className="text-muted">{req.requester_phone} &bull; {req.requester_email}</div>
                      </div>
                    </td>
                    <td>
                      <Badge bg={req.exact_match ? 'success' : 'info'}>
                        {req.exact_match ? 'Group & City' : req.blood_group === profile.blood_group ? 'Blood Group' : 'Same City'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Card>

      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Donor Profile</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveProfile}>
          <Modal.Body>
            <div className="row g-3">
              <div className="col-md-6">
                <Form.Label>Blood Group</Form.Label>
                <Form.Select
                  value={editForm.blood_group}
                  onChange={(e) => setEditForm(prev => ({ ...prev, blood_group: e.target.value }))}
                  required
                >
                  {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </Form.Select>
              </div>
              <div className="col-md-6">
                <Form.Label>Age</Form.Label>
                <Form.Control
                  type="number"
                  min={18}
                  max={65}
                  value={editForm.age}
                  onChange={(e) => setEditForm(prev => ({ ...prev, age: e.target.value }))}
                  required
                />
              </div>
              <div className="col-md-6">
                <Form.Label>Gender</Form.Label>
                <Form.Select
                  value={editForm.gender}
                  onChange={(e) => setEditForm(prev => ({ ...prev, gender: e.target.value }))}
                  required
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Form.Select>
              </div>
              <div className="col-md-6">
                <Form.Label>Phone</Form.Label>
                <Form.Control
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>
              <div className="col-12">
                <Form.Label>City</Form.Label>
                <Form.Control
                  value={editForm.city}
                  onChange={(e) => setEditForm(prev => ({ ...prev, city: e.target.value }))}
                  required
                />
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
