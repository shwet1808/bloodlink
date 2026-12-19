import { useState, useEffect } from 'react';
import { Form, Button, Table, Badge, Spinner, Card } from 'react-bootstrap';
import { bloodBankApi } from '../api/client';
import { BloodGroupBadge } from '../components/BloodGroupBadge';
import { StockMeter } from '../components/StockMeter';
import { EmptyState } from '../components/EmptyState';
import { BLOOD_GROUPS, CITIES } from '../utils/format';
import { useToast } from '../components/Toast';

export function BloodStock() {
  const { showToast } = useToast();
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ blood_group: '', city: '' });

  const loadStock = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.blood_group) params.blood_group = filters.blood_group;
      if (filters.city) params.city = filters.city;
      const { data } = await bloodBankApi.getStock(params);
      setStock(data.data);
    } catch (err) {
      showToast('Failed to load stock', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStock();
  }, [filters]);

  const groupedStock = stock.reduce((acc, item) => {
    if (!acc[item.bank_id]) {
      acc[item.bank_id] = {
        bank_id: item.bank_id,
        bank_name: item.bank_name,
        city: item.city,
        address: item.address,
        phone: item.phone,
        groups: []
      };
    }
    acc[item.bank_id].groups.push(item);
    return acc;
  }, {});

  const banks = Object.values(groupedStock);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blood Stock</h1>
          <p className="page-subtitle">Real-time availability across blood banks</p>
        </div>
      </div>

      <div className="card mb-4">
        <Card.Body>
          <Form className="row g-3 align-items-end" onSubmit={(e) => e.preventDefault()}>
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
            <div className="col-md-4">
              <Button variant="outline-secondary" onClick={() => setFilters({ blood_group: '', city: '' })} className="w-100">
                Clear Filters
              </Button>
            </div>
          </Form>
        </Card.Body>
      </div>

      {loading ? (
        <div className="d-flex align-items-center justify-content-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : banks.length === 0 ? (
        <EmptyState
          icon="bi-droplet-half"
          title="No Stock Data"
          description="No blood banks match your current filters."
        />
      ) : (
        <div className="row g-4">
          {banks.map(bank => (
            <div key={bank.bank_id} className="col-lg-6 col-xl-4">
              <Card className="h-100">
                <Card.Header className="d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="mb-0">{bank.bank_name}</h5>
                    <small className="text-muted">{bank.city}</small>
                  </div>
                </Card.Header>
                <Card.Body>
                  <div className="mb-3">
                    <small className="text-muted d-block">{bank.address}</small>
                    <small className="text-muted">{bank.phone}</small>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {BLOOD_GROUPS.map(bg => {
                      const stockItem = bank.groups.find(g => g.blood_group === bg);
                      const units = stockItem?.units_available ?? 0;
                      return (
                        <div key={bg} className="d-flex align-items-center gap-1 px-2 py-1 rounded" style={{ background: 'var(--muted-light)', minWidth: 80 }}>
                          <BloodGroupBadge bloodGroup={bg} size="sm" />
                          <span className="fw-medium small">{units}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div>
                    {bank.groups.map(item => (
                      <StockMeter
                        key={`${bank.bank_id}-${item.blood_group}`}
                        units={item.units_available}
                        max={20}
                        label={item.blood_group}
                        showLabel
                      />
                    ))}
                  </div>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}