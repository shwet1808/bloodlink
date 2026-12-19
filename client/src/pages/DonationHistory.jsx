import { useEffect, useState } from 'react';
import { Table, Spinner, Badge } from 'react-bootstrap';
import { donorApi } from '../api/client';
import { EmptyState } from '../components/EmptyState';
import { formatDate } from '../utils/format';
import { useToast } from '../components/Toast';

export function DonationHistory() {
  const { showToast } = useToast();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    try {
      const { data } = await donorApi.getDonations();
      setDonations(data.data);
    } catch (err) {
      showToast('Failed to load donation history', 'error');
    } finally {
      setLoading(false);
    }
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
          <h1 className="page-title">Donation History</h1>
          <p className="page-subtitle">Your complete donation record</p>
        </div>
      </div>

      {donations.length === 0 ? (
        <EmptyState
          icon="bi-heart-pulse"
          title="No Donations Yet"
          description="Your donation history will appear here after you make your first donation."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Blood Bank</th>
                  <th>City</th>
                  <th>Units</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {donations.map(donation => (
                  <tr key={donation.donation_id}>
                    <td>{formatDate(donation.donation_date)}</td>
                    <td className="fw-medium">{donation.bank_name}</td>
                    <td>{donation.city}</td>
                    <td>
                      <Badge className="bg-crimson">{donation.units} unit{donation.units > 1 ? 's' : ''}</Badge>
                    </td>
                    <td><Badge className="bg-success">Completed</Badge></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}