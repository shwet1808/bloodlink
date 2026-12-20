import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Spinner, Tabs, Tab, Table, Badge } from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { adminApi } from '../api/client';
import { StatCard } from '../components/StatCard';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { useToast } from '../components/Toast';
import { formatDate, getEligibility } from '../utils/format';

const COLORS = ['#C1121F', '#0F766E', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#64748B'];

// Displays admin summary statistics, charts, and full donor/requester directories.
export function AdminDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [donors, setDonors] = useState([]);
  const [requesters, setRequesters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  // Fetches dashboard summary stats alongside full donor and requester lists.
  const loadDashboard = async () => {
    try {
      const [statsRes, donorsRes, requestersRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.listDonors(),
        adminApi.listRequesters()
      ]);
      setStats(statsRes.data.data);
      setDonors(donorsRes.data.data || []);
      setRequesters(requestersRes.data.data || []);
    } catch (err) {
      showToast('Failed to load dashboard', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center vh-100">
        <Spinner animation="border" variant="primary" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  if (!stats) return null;

  const stockData = stats.stockByGroup.map((item, index) => ({
    bloodGroup: item.blood_group,
    units: Number(item.total_units),
    color: COLORS[index % COLORS.length]
  }));

  const requestData = stats.requestStatusCounts.map(item => ({
    status: item.status,
    count: Number(item.count),
    color: item.status === 'Approved' ? '#0F766E' : item.status === 'Rejected' ? '#C1121F' : '#F59E0B'
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">System overview, user directories, and blood bank metrics</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard
          title="Total Users"
          value={stats.totals.users}
          icon="bi-person-badge-fill"
          iconBg="bg-primary-light text-primary"
        />
        <StatCard
          title="Total Donors"
          value={stats.totals.donors}
          icon="bi-people-fill"
          iconBg="bg-crimson-light text-crimson"
        />
        <StatCard
          title="Total Requesters"
          value={stats.totals.requesters}
          icon="bi-person-lines-fill"
          iconBg="bg-info-light text-info"
        />
        <StatCard
          title="Total Requests"
          value={stats.requests.total}
          icon="bi-clipboard-data-fill"
          iconBg="bg-teal-light text-teal"
        />
        <StatCard
          title="Fulfilled Requests"
          value={stats.requests.approved}
          icon="bi-check-circle-fill"
          iconBg="bg-success-light text-success"
        />
        <StatCard
          title="Pending Requests"
          value={stats.requests.pending}
          icon="bi-hourglass-split"
          iconBg="bg-warning-light text-warning"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.requests.rejected}
          icon="bi-x-circle-fill"
          iconBg="bg-danger-light text-danger"
        />
        <StatCard
          title="Blood Banks"
          value={stats.totals.banks}
          icon="bi-building-fill"
          iconBg="bg-teal-light text-teal"
        />
        <StatCard
          title="Total Donations"
          value={stats.totals.donations}
          icon="bi-heart-fill"
          iconBg="bg-danger-light text-danger"
        />
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <Card>
            <Card.Header>Blood Stock by Group</Card.Header>
            <Card.Body>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stockData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="bloodGroup" type="category" tick={{ fill: '#0B132B', fontSize: 13, fontWeight: 500 }} axisLine={false} tickLine={false} width={60} />
                    <Tooltip
                      contentStyle={{ background: '#0B132B', border: 'none', borderRadius: 8, color: '#fff' }}
                      formatter={(value) => [`${value} units`, 'Units']}
                    />
                    <Bar
                      dataKey="units"
                      radius={[0, 4, 4, 0]}
                      maxBarSize={40}
                      fill="#C1121F"
                    >
                      {stockData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </div>

        <div className="col-lg-5">
          <Card>
            <Card.Header>Request Status Distribution</Card.Header>
            <Card.Body>
              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={requestData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      dataKey="count"
                      nameKey="status"
                      label={({ status, count, percent }) => `${status}: ${count} (${(percent * 100).toFixed(0)}%)`}
                      labelLine={false}
                    >
                      {requestData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#0B132B', border: 'none', borderRadius: 8, color: '#fff' }}
                      formatter={(value, name) => [`${value} requests`, name]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>

      <Card className="mt-4">
        <Card.Header>User Directories</Card.Header>
        <Card.Body>
          <Tabs defaultActiveKey="donors" className="mb-3">
            <Tab eventKey="donors" title={`All Donors (${donors.length})`}>
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Blood Group</th>
                      <th>Age / Gender</th>
                      <th>Availability</th>
                      <th>Eligibility</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.map(d => {
                      const elig = getEligibility(d.last_donation_date);
                      return (
                        <tr key={d.donor_id}>
                          <td className="fw-monospace">#{d.donor_id}</td>
                          <td className="fw-medium">{d.name}</td>
                          <td>{d.email}</td>
                          <td>{d.phone}</td>
                          <td>{d.city}</td>
                          <td><BloodGroupBadge bloodGroup={d.blood_group} /></td>
                          <td>{d.age} / {d.gender}</td>
                          <td>
                            <Badge bg={d.availability === 'Available' ? 'success' : 'secondary'}>
                              {d.availability}
                            </Badge>
                          </td>
                          <td>
                            <Badge bg={elig.variant === 'success' ? 'success' : 'warning'}>
                              {elig.label}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              </div>
            </Tab>

            <Tab eventKey="requesters" title={`All Requesters (${requesters.length})`}>
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead>
                    <tr>
                      <th>User ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>City</th>
                      <th>Requests Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requesters.map(r => (
                      <tr key={r.user_id}>
                        <td className="fw-monospace">#{r.user_id}</td>
                        <td className="fw-medium">{r.name}</td>
                        <td>{r.email}</td>
                        <td>{r.phone}</td>
                        <td>{r.city}</td>
                        <td><Badge bg="info">{r.request_count}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>

      <div className="row g-4 mt-4">
        <div className="col-12">
          <Card>
            <Card.Header>Quick Actions</Card.Header>
            <Card.Body>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/admin/banks" className="btn btn-outline-primary">
                  <i className="bi bi-building me-1"></i> Manage Blood Banks
                </Link>
                <Link to="/admin/stock" className="btn btn-outline-teal">
                  <i className="bi bi-droplet me-1"></i> Manage Stock
                </Link>
                <Link to="/admin/requests" className="btn btn-outline-warning">
                  <i className="bi bi-clipboard-check me-1"></i> Review Requests
                </Link>
                <Link to="/admin/donations" className="btn btn-outline-danger">
                  <i className="bi bi-heart me-1"></i> View Donations
                </Link>
              </div>
            </Card.Body>
          </Card>
        </div>
      </div>
    </div>
  );
}
