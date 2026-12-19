import { useState, useEffect } from 'react';
import { Form, Button, Table, Modal, Spinner, Badge, Alert } from 'react-bootstrap';
import { bloodBankApi } from '../api/client';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { useToast } from '../components/Toast';
import { BLOOD_GROUPS } from '../utils/format';

export function AdminStock() {
  const { showToast } = useToast();
  const [stock, setStock] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ bank_id: '', blood_group: '', units_available: 0 });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [stockRes, banksRes] = await Promise.all([
        bloodBankApi.getStock(),
        bloodBankApi.list()
      ]);
      setStock(stockRes.data.data);
      setBanks(banksRes.data.data);
    } catch (err) {
      showToast('Failed to load stock', 'error');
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
      await bloodBankApi.updateStock(formData.bank_id, {
        blood_group: formData.blood_group,
        units_available: Number(formData.units_available)
      });
      showToast('Stock updated', 'success');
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
    if (!data.bank_id) errors.bank_id = 'Blood bank is required';
    if (!data.blood_group) errors.blood_group = 'Blood group is required';
    if (data.units_available === '' || data.units_available < 0) errors.units_available = 'Valid units required';
    return errors;
  };

  const openEditModal = (item) => {
    setEditingStock(item);
    setFormData({
      bank_id: String(item.bank_id),
      blood_group: item.blood_group,
      units_available: item.units_available
    });
    setFormErrors({});
    setShowModal(true);
  };

  const groupedStock = stock.reduce((acc, item) => {
    if (!acc[item.bank_id]) {
      acc[item.bank_id] = {
        bank_id: item.bank_id,
        bank_name: item.bank_name,
        city: item.city,
        groups: []
      };
    }
    acc[item.bank_id].groups.push(item);
    return acc;
  }, {});

  const bankGroups = Object.values(groupedStock);

  if (loading) {
    return <div className="d-flex align-items-center justify-content-center py-5"><Spinner /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blood Stock Management</h1>
          <p className="page-subtitle">Update unit availability for each blood bank and group</p>
        </div>
      </div>

      {bankGroups.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-droplet-half fs-1 text-muted mb-3"></i>
            <h4>No Stock Data</h4>
            <p className="text-muted">Add blood banks first, then stock will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {bankGroups.map(bank => (
            <div key={bank.bank_id} className="col-lg-6 col-xl-4">
              <div className="card h-100">
                <div className="card-header d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0">{bank.bank_name}</h5>
                    <small className="text-muted">{bank.city}</small>
                  </div>
                </div>
                <div className="card-body">
                  <div className="table-responsive">
                    <Table className="mb-0" size="sm">
                      <thead>
                        <tr>
                          <th>Blood Group</th>
                          <th>Units</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {BLOOD_GROUPS.map(bg => {
                          const item = bank.groups.find(g => g.blood_group === bg);
                          const units = item?.units_available ?? 0;
                          return (
                            <tr key={bg}>
                              <td><BloodGroupBadge bloodGroup={bg} /></td>
                              <td className="fw-medium">{units}</td>
                              <td>
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  onClick={() => openEditModal(item || { bank_id: bank.bank_id, blood_group: bg, units_available: 0 })}
                                >
                                  <i className="bi bi-pencil"></i>
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update Stock</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Alert variant="danger" className="mb-3" style={{ display: Object.keys(formErrors).length ? 'block' : 'none' }}>
              Please fix the errors below.
            </Alert>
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
            <div className="mb-3">
              <Form.Label>Blood Group</Form.Label>
              <Form.Select
                value={formData.blood_group}
                onChange={(e) => setFormData(prev => ({ ...prev, blood_group: e.target.value }))}
                isInvalid={!!formErrors.blood_group}
              >
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </Form.Select>
              <Form.Control.Feedback type="invalid">{formErrors.blood_group}</Form.Control.Feedback>
            </div>
            <div className="mb-3">
              <Form.Label>Units Available</Form.Label>
              <Form.Control
                type="number"
                min={0}
                max={1000}
                value={formData.units_available}
                onChange={(e) => setFormData(prev => ({ ...prev, units_available: Number(e.target.value) }))}
                isInvalid={!!formErrors.units_available}
              />
              <Form.Control.Feedback type="invalid">{formErrors.units_available}</Form.Control.Feedback>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : 'Update Stock'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}