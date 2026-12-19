import { useState, useEffect } from 'react';
import { Form, Button, Table, Modal, Spinner, Badge, Alert, InputGroup } from 'react-bootstrap';
import { adminApi, donorApi, bloodBankApi } from '../api/client';
import { useToast } from '../components/Toast';
import { formatDate, BLOOD_GROUPS } from '../utils/format';

export function AdminDonations() {
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ donor_id: '', bank_id: '', donation_date: '', units: 1 });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [donationsRes, donorsRes, banksRes] = await Promise.all([
        adminApi.listDonations(),
        donorApi.search({}), // Get all donors
        bloodBankApi.list()
      ]);
      setDonations(donationsRes.data.data);
      setDonors(donorsRes.data.data);
      setBanks(banksRes.data.data);
    } catch (err) {
      showToast('Failed to load donations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      await adminApi.recordDonation({
        donor_id: Number(formData.donor_id),
        bank_id: Number(formData.bank_id),
        donation_date: formData.donation_date,
        units: Number(formData.units)
      });
      showToast('Donation recorded', 'success');
      setShowModal(false);
      loadData();
    } catch (err) {
      const message = err.response?.data?.message || 'Operation failed';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const validateForm = (data) => {
    const errors = {};
    if (!data.donor_id) errors.donor_id = 'Donor is required';
    if (!data.bank_id) errors.bank_id = 'Blood bank is required';
    if (!data.donation_date) errors.donation_date = 'Date is required';
    if (!data.units || data.units < 1) errors.units = 'At least 1 unit required';
    return errors;
  };

  const openCreateModal = () => {
    setFormData({
      donor_id: '',
      bank_id: '',
      donation_date: new Date().toISOString().split('T')[0],
      units: 1
    });
    setFormErrors({});
    setShowModal(true);
  };

  if (loading) {
    return <div className="d-flex align-items-center justify-content-center py-5"><Spinner /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Donations</h1>
          <p className="page-subtitle">View and record blood donations</p>
        </div>
        <Button variant="primary" onClick={openCreateModal}>
          <i className="bi bi-plus-circle"></i> Record Donation
        </Button>
      </div>

      {donations.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-heart fs-1 text-muted mb-3"></i>
            <h4>No Donations Recorded</h4>
            <p className="text-muted">Record the first donation to get started.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Donor</th>
                  <th>Blood Group</th>
                  <th>Blood Bank</th>
                  <th>City</th>
                  <th>Units</th>
                </tr>
              </thead>
              <tbody>
                {donations.map(donation => (
                  <tr key={donation.donation_id}>
                    <td>{formatDate(donation.donation_date)}</td>
                    <td className="fw-medium">{donation.donor_name}</td>
                    <td><Badge className="bg-crimson">{donation.blood_group}</Badge></td>
                    <td>{donation.bank_name}</td>
                    <td>{donation.city}</td>
                    <td><Badge className="bg-crimson">{donation.units} unit{donation.units > 1 ? 's' : ''}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Record Donation</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Alert variant="danger" className="mb-3" style={{ display: Object.keys(formErrors).length ? 'block' : 'none' }}>
              Please fix the errors below.
            </Alert>
            <div className="mb-3">
              <Form.Label>Donor</Form.Label>
              <Form.Select
                value={formData.donor_id}
                onChange={(e) => setFormData(prev => ({ ...prev, donor_id: e.target.value }))}
                isInvalid={!!formErrors.donor_id}
              >
                <option value="">Select donor</option>
                {donors.map(d => (
                  <option key={d.donor_id} value={d.donor_id}>
                    {d.name} ({d.blood_group}) - {d.city}
                  </option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{formErrors.donor_id}</Form.Control.Feedback>
            </div>
            <div className="mb-3">
              <Form.Label>Blood Bank</Form.Label>
              <Form.Select
                value={formData.bank_id}
                onChange={(e) => setFormData(prev => ({ ...prev, bank_id: e.target.value }))}
                isInvalid={!!formErrors.bank_id}
              >
                <option value="">Select blood bank</option>
                {banks.map(b => <option key={b.bank_id} value={b.bank_id}>{b.bank_name} ({b.city})</option>)}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{formErrors.bank_id}</Form.Control.Feedback>
            </div>
            <div className="row g-3">
              <div className="col-md-6">
                <Form.Label>Donation Date</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.donation_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, donation_date: e.target.value }))}
                  isInvalid={!!formErrors.donation_date}
                  max={new Date().toISOString().split('T')[0]}
                />
                <Form.Control.Feedback type="invalid">{formErrors.donation_date}</Form.Control.Feedback>
              </div>
              <div className="col-md-6">
                <Form.Label>Units</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="number"
                    min={1}
                    max={10}
                    value={formData.units}
                    onChange={(e) => setFormData(prev => ({ ...prev, units: Number(e.target.value) }))}
                    isInvalid={!!formErrors.units}
                  />
                  <InputGroup.Text>units</InputGroup.Text>
                </InputGroup>
                <Form.Control.Feedback type="invalid">{formErrors.units}</Form.Control.Feedback>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : 'Record Donation'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}