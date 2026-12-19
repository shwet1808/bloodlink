import { useState, useEffect } from 'react';
import { Form, Button, Table, Modal, Spinner, Badge, Alert } from 'react-bootstrap';
import { requestApi, bloodBankApi } from '../api/client';
import { StatusStepper } from '../components/StatusStepper';
import { useToast } from '../components/Toast';
import { formatDate, BLOOD_GROUPS } from '../utils/format';

export function AdminRequests() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [approvalBanks, setApprovalBanks] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [viewOnly, setViewOnly] = useState(false);
  const [formData, setFormData] = useState({ status: '', bank_id: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const [requestsRes, banksRes] = await Promise.all([
        requestApi.listAll(params),
        bloodBankApi.list()
      ]);
      setRequests(requestsRes.data.data);
      setBanks(banksRes.data.data);
    } catch (err) {
      showToast('Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = (request) => {
    setSelectedRequest(request);
    setViewOnly(false);
    setFormData({ status: 'Approved', bank_id: '' });
    setFormErrors({});
    fetchApprovalBanks(request.blood_group, request.units_needed);
    setShowModal(true);
  };

  const handleReject = (request) => {
    setSelectedRequest(request);
    setViewOnly(false);
    setFormData({ status: 'Rejected', bank_id: '' });
    setFormErrors({});
    setApprovalBanks([]);
    setShowModal(true);
  };

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setViewOnly(true);
    setFormData({ status: request.status, bank_id: '' });
    setFormErrors({});
    setApprovalBanks([]);
    setShowModal(true);
  };

  const fetchApprovalBanks = async (bloodGroup, unitsNeeded) => {
    try {
      const { data } = await bloodBankApi.getApprovalOptions({ blood_group: bloodGroup, units_needed: unitsNeeded });
      setApprovalBanks(data.data);
    } catch (err) {
      showToast('Failed to load banks', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequest || viewOnly) return;

    const errors = validateForm(formData, selectedRequest);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      const payload = formData.status === 'Approved'
        ? { status: 'Approved', bank_id: Number(formData.bank_id) }
        : { status: 'Rejected' };
      await requestApi.updateStatus(selectedRequest.request_id, payload);
      showToast(`Request ${formData.status.toLowerCase()}`, 'success');
      setShowModal(false);
      loadData();
    } catch (err) {
      const message = err.response?.data?.message || 'Operation failed';
      showToast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const validateForm = (data, request) => {
    const errors = {};
    if (!data.status) errors.status = 'Status is required';
    if (data.status === 'Approved' && !data.bank_id) errors.bank_id = 'Blood bank is required for approval';
    if (data.status === 'Approved' && approvalBanks.length === 0) errors.bank_id = 'No banks have sufficient stock';
    return errors;
  };

  const statusBadge = (status) => {
    const variants = { Pending: 'warning', Approved: 'success', Rejected: 'danger' };
    return <Badge className={`bg-${variants[status] || 'secondary'}`}>{status}</Badge>;
  };

  if (loading) {
    return <div className="d-flex align-items-center justify-content-center py-5"><Spinner /></div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Request Management</h1>
          <p className="page-subtitle">Review and approve blood requests</p>
        </div>
        <Form.Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: 180 }}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </Form.Select>
      </div>

      {requests.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-clipboard-check fs-1 text-muted mb-3"></i>
            <h4>No Requests</h4>
            <p className="text-muted">No requests match the current filter.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Hospital</th>
                  <th>City</th>
                  <th>Required By</th>
                  <th>Requester</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request.request_id}>
                    <td className="fw-monospace">#{request.request_id}</td>
                    <td className="fw-medium">{request.patient_name}</td>
                    <td><Badge className="bg-crimson">{request.blood_group}</Badge></td>
                    <td>{request.units_needed}</td>
                    <td>{request.hospital_name}</td>
                    <td>{request.city}</td>
                    <td>{formatDate(request.required_date)}</td>
                    <td>{request.requester_name}</td>
                    <td>{statusBadge(request.status)}</td>
                    <td>
                      {request.status === 'Pending' && (
                        <div className="btn-group btn-group-sm">
                          <Button variant="outline-success" size="sm" onClick={() => handleApprove(request)}>
                            <i className="bi bi-check-circle"></i> Approve
                          </Button>
                          <Button variant="outline-danger" size="sm" onClick={() => handleReject(request)}>
                            <i className="bi bi-x-circle"></i> Reject
                          </Button>
                        </div>
                      )}
                      {request.status !== 'Pending' && (
                        <Button variant="outline-primary" size="sm" onClick={() => handleViewDetails(request)}>
                          <i className="bi bi-eye"></i> View
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      <Modal show={showModal} onHide={() => { setShowModal(false); setSelectedRequest(null); }} centered>
        <Modal.Header closeButton>
          <Modal.Title>{viewOnly ? 'Request Details' : (formData.status === 'Approved' ? 'Approve Request' : 'Reject Request')}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {selectedRequest && (
              <>
                <div className="mb-3 p-3 rounded" style={{ background: 'var(--muted-light)' }}>
                  <h6 className="mb-2">Request Details</h6>
                  <div className="row g-2 small">
                    <div className="col-6"><strong>Patient:</strong> {selectedRequest.patient_name}</div>
                    <div className="col-6"><strong>Blood Group:</strong> <Badge className="bg-crimson">{selectedRequest.blood_group}</Badge></div>
                    <div className="col-6"><strong>Units:</strong> {selectedRequest.units_needed}</div>
                    <div className="col-6"><strong>Hospital:</strong> {selectedRequest.hospital_name}</div>
                    <div className="col-6"><strong>City:</strong> {selectedRequest.city}</div>
                    <div className="col-6"><strong>Required By:</strong> {formatDate(selectedRequest.required_date)}</div>
                  </div>
                </div>

                {!viewOnly && (
                  <>
                    <Alert variant="danger" className="mb-3" style={{ display: Object.keys(formErrors).length ? 'block' : 'none' }}>
                      Please fix the errors below.
                    </Alert>

                    <div className="mb-3">
                      <Form.Label>Action</Form.Label>
                      <Form.Select
                        value={formData.status}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, status: e.target.value, bank_id: '' }));
                          if (e.target.value === 'Approved') {
                            fetchApprovalBanks(selectedRequest.blood_group, selectedRequest.units_needed);
                          } else {
                            setApprovalBanks([]);
                          }
                        }}
                        isInvalid={!!formErrors.status}
                      >
                        <option value="Approved">Approve</option>
                        <option value="Rejected">Reject</option>
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{formErrors.status}</Form.Control.Feedback>
                    </div>

                    {formData.status === 'Approved' && (
                      <div className="mb-3">
                        <Form.Label>Approve from Bank</Form.Label>
                        <Form.Select
                          value={formData.bank_id}
                          onChange={(e) => setFormData(prev => ({ ...prev, bank_id: e.target.value }))}
                          isInvalid={!!formErrors.bank_id}
                        >
                          <option value="">Select blood bank with sufficient stock</option>
                          {approvalBanks.map(bank => (
                            <option key={bank.bank_id} value={bank.bank_id}>
                              {bank.bank_name} ({bank.city}) - {bank.units_available} units available
                            </option>
                          ))}
                        </Form.Select>
                        <Form.Control.Feedback type="invalid">{formErrors.bank_id}</Form.Control.Feedback>
                        {approvalBanks.length === 0 && (
                          <Form.Text className="text-danger">
                            <i className="bi bi-exclamation-triangle"></i> No banks have sufficient stock for this request.
                          </Form.Text>
                        )}
                      </div>
                    )}
                  </>
                )}

                <div className="mb-3">
                  <Form.Label>Status Timeline</Form.Label>
                  <StatusStepper currentStatus={formData.status || selectedRequest.status} />
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button type="button" variant="secondary" onClick={() => { setShowModal(false); setSelectedRequest(null); }}>{viewOnly ? 'Close' : 'Cancel'}</Button>
            {!viewOnly && (
              <Button type="submit" variant={formData.status === 'Approved' ? 'success' : 'danger'} disabled={submitting}>
                {submitting ? <Spinner size="sm" /> : formData.status}
              </Button>
            )}
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}