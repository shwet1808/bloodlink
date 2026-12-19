import { useState, useEffect } from 'react';
import { Form, Button, Table, Modal, Spinner, Alert, InputGroup } from 'react-bootstrap';
import { bloodBankApi } from '../api/client';
import { useToast } from '../components/Toast';
import { ConfirmModal } from '../components/ConfirmModal';

export function AdminBanks() {
  const { showToast } = useToast();
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBank, setEditingBank] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ bank_name: '', city: '', address: '', phone: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadBanks();
  }, []);

  const loadBanks = async () => {
    setLoading(true);
    try {
      const { data } = await bloodBankApi.list();
      setBanks(data.data);
    } catch (err) {
      showToast('Failed to load banks', 'error');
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
      if (editingBank) {
        await bloodBankApi.update(editingBank.bank_id, formData);
        showToast('Blood bank updated', 'success');
      } else {
        await bloodBankApi.create(formData);
        showToast('Blood bank created', 'success');
      }
      setShowModal(false);
      loadBanks();
    } catch (err) {
      const message = err.response?.data?.message || 'Operation failed';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const validateForm = (data) => {
    const errors = {};
    if (!data.bank_name?.trim()) errors.bank_name = 'Bank name is required';
    if (!data.city?.trim()) errors.city = 'City is required';
    if (!data.address?.trim()) errors.address = 'Address is required';
    if (!data.phone?.trim()) errors.phone = 'Phone is required';
    return errors;
  };

  const openCreateModal = () => {
    setEditingBank(null);
    setFormData({ bank_name: '', city: '', address: '', phone: '' });
    setFormErrors({});
    setShowModal(true);
  };

  const openEditModal = (bank) => {
    setEditingBank(bank);
    setFormData({ bank_name: bank.bank_name, city: bank.city, address: bank.address, phone: bank.phone });
    setFormErrors({});
    setShowModal(true);
  };

  const confirmDelete = (bank) => {
    setDeleteConfirm(bank);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setSubmitting(true);
    try {
      await bloodBankApi.delete(deleteConfirm.bank_id);
      showToast('Blood bank deleted', 'success');
      loadBanks();
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
      setDeleteConfirm(null);
    }
  };

  if (loading) {
    return <div className="d-flex align-items-center justify-content-center py-5"><Spinner /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blood Banks</h1>
          <p className="page-subtitle">Manage blood bank information</p>
        </div>
        <Button variant="primary" onClick={openCreateModal}>
          <i className="bi bi-plus-circle"></i> Add Blood Bank
        </Button>
      </div>

      {banks.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-building fs-1 text-muted mb-3"></i>
            <h4>No Blood Banks</h4>
            <p className="text-muted">Add your first blood bank to get started.</p>
            <Button variant="primary" onClick={openCreateModal}>Add Blood Bank</Button>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>City</th>
                  <th>Address</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {banks.map(bank => (
                  <tr key={bank.bank_id}>
                    <td className="fw-medium">{bank.bank_name}</td>
                    <td>{bank.city}</td>
                    <td>{bank.address}</td>
                    <td>{bank.phone}</td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Button variant="outline-primary" size="sm" onClick={() => openEditModal(bank)}>
                          <i className="bi bi-pencil"></i>
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => confirmDelete(bank)}>
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{editingBank ? 'Edit Blood Bank' : 'Add Blood Bank'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Alert variant="danger" className="mb-3" style={{ display: Object.keys(formErrors).length ? 'block' : 'none' }}>
              Please fix the errors below.
            </Alert>
            <div className="mb-3">
              <Form.Label>Bank Name</Form.Label>
              <Form.Control
                value={formData.bank_name}
                onChange={(e) => setFormData(prev => ({ ...prev, bank_name: e.target.value }))}
                isInvalid={!!formErrors.bank_name}
              />
              <Form.Control.Feedback type="invalid">{formErrors.bank_name}</Form.Control.Feedback>
            </div>
            <div className="mb-3">
              <Form.Label>City</Form.Label>
              <Form.Control
                value={formData.city}
                onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                isInvalid={!!formErrors.city}
              />
              <Form.Control.Feedback type="invalid">{formErrors.city}</Form.Control.Feedback>
            </div>
            <div className="mb-3">
              <Form.Label>Address</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                isInvalid={!!formErrors.address}
              />
              <Form.Control.Feedback type="invalid">{formErrors.address}</Form.Control.Feedback>
            </div>
            <div className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                isInvalid={!!formErrors.phone}
              />
              <Form.Control.Feedback type="invalid">{formErrors.phone}</Form.Control.Feedback>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : (editingBank ? 'Update' : 'Create')}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={!!deleteConfirm}
        onHide={() => setDeleteConfirm(null)}
        onConfirm={handleDelete}
        title="Delete Blood Bank"
        body={`Are you sure you want to delete "${deleteConfirm?.bank_name}"? This will also delete all stock records for this bank. Donations will prevent deletion.`}
        confirmLabel="Delete"
        variant="danger"
        loading={submitting}
      />
    </div>
  );
}