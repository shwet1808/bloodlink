import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Row, Col, Spinner } from 'react-bootstrap';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { adminApi } from '../api/client';
import { StatCard } from '../components/StatCard';
import { useToast } from '../components/Toast';

const COLORS = ['#C1121F', '#0F766E', '#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#64748B'];

export function AdminDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const { data } = await adminApi.getDashboard();
      setStats(data.data);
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
          <p className="page-subtitle">System overview and key metrics</p>
        </div>
      </div>

      <div className="stat-grid">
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
        <StatCard
          title="Pending Requests"
          value={stats.requests.pending}
          icon="bi-hourglass-split"
          iconBg="bg-warning-light text-warning"
        />
        <StatCard
          title="Approved Requests"
          value={stats.requests.approved}
          icon="bi-check-circle-fill"
          iconBg="bg-success-light text-success"
        />
        <StatCard
          title="Rejected Requests"
          value={stats.requests.rejected}
          icon="bi-x-circle-fill"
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