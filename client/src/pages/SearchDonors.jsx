import { useState, useEffect } from 'react';
import { Form, Button, Table, Badge, Spinner, InputGroup } from 'react-bootstrap';
import { donorApi } from '../api/client';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { EmptyState } from '../components/EmptyState';
import { getEligibility } from '../utils/format';
import { BLOOD_GROUPS, CITIES } from '../utils/format';
import { useToast } from '../components/Toast';

export function SearchDonors() {
  const { showToast } = useToast();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ blood_group: '', city: '' });

  const handleSearch = async (e, overrideFilters) => {
    e?.preventDefault();
    const active = overrideFilters ?? filters;
    const params = {};
    if (active.blood_group) params.blood_group = active.blood_group;
    if (active.city) params.city = active.city;
    setLoading(true);
    try {
      const { data } = await donorApi.search(params);
      setDonors(data.data);
    } catch (err) {
      showToast('Search failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Search Donors</h1>
          <p className="page-subtitle">Find eligible donors by blood group and location</p>
        </div>
      </div>

      <div className="card mb-4">
        <Card.Body>
          <Form onSubmit={handleSearch} className="row g-3 align-items-end">
            <div className="col-md-4">
              <Form.Label>Blood Group</Form.Label>
              <Form.Select
                value={filters.blood_group}
                onChange={(e) => setFilters(prev => ({ ...prev, blood_group: e.target.value }))}
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </Form.Select>
            </div>
            <div className="col-md-4">
              <Form.Label>City</Form.Label>
              <Form.Select
                value={filters.city}
                onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
              >
                <option value="">All Cities</option>
                {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
              </Form.Select>
            </div>
            <div className="col-md-4 d-flex gap-2">
              <Button type="submit" variant="primary" disabled={loading} className="flex-fill">
                {loading ? <Spinner size="sm" /> : 'Search'}
              </Button>
              <Button type="button" variant="outline-secondary" onClick={() => { const empty = { blood_group: '', city: '' }; setFilters(empty); handleSearch(null, empty); }}>
                Clear
              </Button>
            </div>
          </Form>
        </Card.Body>
      </div>

      {donors.length === 0 && !loading ? (
        <EmptyState
          icon="bi-search-heart"
          title="No Donors Found"
          description="Try adjusting your search criteria or check back later."
        />
      ) : (
        <div className="card">
          <div className="table-responsive">
            <Table className="mb-0" hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Blood Group</th>
                  <th>City</th>
                  <th>Phone</th>
                  <th>Availability</th>
                  <th>Last Donation</th>
                  <th>Eligibility</th>
                </tr>
              </thead>
              <tbody>
                {donors.map(donor => {
                  const eligibility = getEligibility(donor.last_donation_date);
                  return (
                    <tr key={donor.donor_id}>
                      <td className="fw-medium">{donor.name}</td>
                      <td><BloodGroupBadge bloodGroup={donor.blood_group} /></td>
                      <td>{donor.city}</td>
                      <td>{donor.phone || <span className="text-muted">-</span>}</td>
                      <td>
                        <Badge className={donor.availability === 'Available' ? 'bg-success' : 'bg-secondary'}>
                          {donor.availability}
                        </Badge>
                      </td>
                      <td>{donor.last_donation_date ? formatDate(donor.last_donation_date) : 'Never'}</td>
                      <td>
                        <Badge className={eligibility.variant === 'success' ? 'bg-success' : 'bg-warning'}>
                          {eligibility.label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

import { Card } from 'react-bootstrap';