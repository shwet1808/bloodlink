import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Table, Button, Badge, Spinner, Modal } from 'react-bootstrap';
import { requestApi, donorApi } from '../api/client';
import { StatusStepper } from '../components/StatusStepper';
import { EmptyState } from '../components/EmptyState';
import { formatDate, getEligibility, generateRequestSummary, copyToClipboard, printContent } from '../utils/format';
import { useToast } from '../components/Toast';

// Displays the requester's submitted blood requests and matching available donors.
export function MyRequests() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [matchingDonors, setMatchingDonors] = useState([]);
  const [donorsLoading, setDonorsLoading] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  // Fetches all blood requests created by the logged-in requester.
  const loadRequests = async () => {
    setLoading(true);
    try {
      const { data } = await requestApi.getMyRequests();
      setRequests(data.data);
    } catch (err) {
      showToast('Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Opens request details modal and loads available donors matching the request's blood group.
  const handleViewDetails = async (request) => {
    setSelectedRequest(request);
    setDonorsLoading(true);
    try {
      const { data } = await donorApi.search({ blood_group: request.blood_group });
      const available = (data.data || []).filter(d => d.availability === 'Available');
      available.sort((a, b) => (b.city === request.city ? 1 : 0) - (a.city === request.city ? 1 : 0));
      setMatchingDonors(available);
    } catch {
      setMatchingDonors([]);
    } finally {
      setDonorsLoading(false);
    }
  };

  // Copies a formatted text summary of the request to clipboard.
  const handleCopySummary = async (request) => {
    try {
      const summary = generateRequestSummary(request);
      await copyToClipboard(summary);
      showToast('Request summary copied to clipboard', 'success');
    } catch {
      showToast('Failed to copy', 'error');
    }
  };

  // Opens a print dialog with the formatted request summary.
  const handlePrint = (request) => {
    const summary = generateRequestSummary(request);
    printContent(summary);
  };

  const statusBadge = (status) => {
    const variants = { Pending: 'warning', Approved: 'success', Rejected: 'danger' };
    return <Badge className={`bg-${variants[status] || 'secondary'}`}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Requests</h1>
          <p className="page-subtitle">Track the status of your blood requests and view matching donors</p>
        </div>
        <Link to="/request/new" className="btn btn-primary">
          <i className="bi bi-plus-circle"></i> New Request
        </Link>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon="bi-file-earmark-text"
          title="No Requests Yet"
          description="Create your first blood request to see it here."
          actionLabel="Create Request"
          onAction={() => navigate('/request/new')}
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Patient</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Hospital</th>
                  <th>City</th>
                  <th>Required By</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => (
                  <tr key={request.request_id}>
                    <td className="fw-monospace">#{request.request_id}</td>
                    <td className="fw-medium">{request.patient_name}</td>
                    <td><span className="badge bg-crimson">{request.blood_group}</span></td>
                    <td>{request.units_needed}</td>
                    <td>{request.hospital_name}</td>
                    <td>{request.city}</td>
                    <td>{formatDate(request.required_date)}</td>
                    <td>{statusBadge(request.status)}</td>
                    <td>
                      <div className="btn-group btn-group-sm">
                        <Button variant="outline-primary" size="sm" onClick={() => handleViewDetails(request)} title="View details & matching donors">
                          <i className="bi bi-eye"></i>
                        </Button>
                        <Button variant="outline-secondary" size="sm" onClick={() => handleCopySummary(request)} title="Copy summary">
                          <i className="bi bi-clipboard"></i>
                        </Button>
                        <Button variant="outline-secondary" size="sm" onClick={() => handlePrint(request)} title="Print summary">
                          <i className="bi bi-printer"></i>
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

      {selectedRequest && (
        <Modal show={!!selectedRequest} onHide={() => setSelectedRequest(null)} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title>Request Details - #{selectedRequest.request_id}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label text-muted">Patient Name</label>
                <p className="fw-medium">{selectedRequest.patient_name}</p>
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted">Blood Group</label>
                <p className="fw-medium"><span className="badge bg-crimson">{selectedRequest.blood_group}</span></p>
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted">Units Needed</label>
                <p className="fw-medium">{selectedRequest.units_needed}</p>
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted">Hospital</label>
                <p className="fw-medium">{selectedRequest.hospital_name}</p>
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted">City</label>
                <p className="fw-medium">{selectedRequest.city}</p>
              </div>
              <div className="col-md-6">
                <label className="form-label text-muted">Required By</label>
                <p className="fw-medium">{formatDate(selectedRequest.required_date)}</p>
              </div>
              <div className="col-12">
                <label className="form-label text-muted">Status Timeline</label>
                <StatusStepper currentStatus={selectedRequest.status} />
              </div>

              <div className="col-12 mt-3">
                <label className="form-label text-muted">Available Matching Donors ({selectedRequest.blood_group})</label>
                {donorsLoading ? (
                  <div className="text-center py-3"><Spinner size="sm" /></div>
                ) : matchingDonors.length === 0 ? (
                  <p className="text-muted small mb-0">No available donors found for {selectedRequest.blood_group}.</p>
                ) : (
                  <div className="table-responsive">
                    <Table size="sm" hover className="mb-0">
                      <thead>
                        <tr>
                          <th>Donor</th>
                          <th>City</th>
                          <th>Phone</th>
                          <th>Eligibility</th>
                        </tr>
                      </thead>
                      <tbody>
                        {matchingDonors.map(d => {
                          const elig = getEligibility(d.last_donation_date);
                          return (
                            <tr key={d.donor_id}>
                              <td className="fw-medium">
                                {d.name} {d.city === selectedRequest.city && <Badge bg="info" className="ms-1">Same City</Badge>}
                              </td>
                              <td>{d.city}</td>
                              <td>{d.phone}</td>
                              <td>
                                <Badge bg={elig.variant === 'success' ? 'success' : 'warning'}>{elig.label}</Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => handleCopySummary(selectedRequest)}>
              <i className="bi bi-clipboard"></i> Copy Summary
            </Button>
            <Button variant="outline-secondary" onClick={() => handlePrint(selectedRequest)}>
              <i className="bi bi-printer"></i> Print
            </Button>
            <Button variant="primary" onClick={() => setSelectedRequest(null)}>Close</Button>
          </Modal.Footer>
        </Modal>
      )}
    </div>
  );
}
