import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert, InputGroup } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { requestApi } from '../api/client';
import { BLOOD_GROUPS } from '../utils/format';
import { useToast } from '../components/Toast';

const requestSchema = z.object({
  patient_name: z.string().min(2, 'Patient name is required').max(80),
  blood_group: z.enum(BLOOD_GROUPS),
  units_needed: z.number().int().min(1, 'At least 1 unit required'),
  hospital_name: z.string().min(2, 'Hospital name is required').max(100),
  city: z.string().min(2, 'City is required').max(40),
  required_date: z.string().refine(date => {
    const selected = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selected >= today;
  }, 'Required date must be today or in the future')
});

export function NewRequest() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting }, watch, setValue } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      required_date: new Date().toISOString().split('T')[0]
    }
  });

  const onSubmit = async (data) => {
    setError('');
    try {
      await requestApi.create(data);
      showToast('Request created successfully!', 'success');
      navigate('/requests');
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create request';
      setError(message);
      showToast(message, 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Blood Request</h1>
          <p className="page-subtitle">Create an urgent blood request for a patient</p>
        </div>
        <Link to="/requests" className="btn btn-ghost">
          <i className="bi bi-arrow-left"></i> Back to Requests
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body p-4">
              {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

              <Form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="row g-3">
                  <div className="col-12">
                    <Form.Label>Patient Name</Form.Label>
                    <Form.Control
                      placeholder="Patient's full name"
                      {...register('patient_name')}
                      isInvalid={!!errors.patient_name}
                    />
                    <Form.Control.Feedback type="invalid">{errors.patient_name?.message}</Form.Control.Feedback>
                  </div>

                  <div className="col-md-6">
                    <Form.Label>Blood Group</Form.Label>
                    <Form.Select
                      {...register('blood_group')}
                      isInvalid={!!errors.blood_group}
                    >
                      <option value="">Select blood group</option>
                      {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">{errors.blood_group?.message}</Form.Control.Feedback>
                  </div>

                  <div className="col-md-6">
                    <Form.Label>Units Needed</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="number"
                        min={1}
                        max={10}
                        placeholder="1"
                        {...register('units_needed', { valueAsNumber: true })}
                        isInvalid={!!errors.units_needed}
                      />
                      <InputGroup.Text>units</InputGroup.Text>
                    </InputGroup>
                    <Form.Control.Feedback type="invalid">{errors.units_needed?.message}</Form.Control.Feedback>
                  </div>

                  <div className="col-12">
                    <Form.Label>Hospital Name</Form.Label>
                    <Form.Control
                      placeholder="Hospital name"
                      {...register('hospital_name')}
                      isInvalid={!!errors.hospital_name}
                    />
                    <Form.Control.Feedback type="invalid">{errors.hospital_name?.message}</Form.Control.Feedback>
                  </div>

                  <div className="col-md-6">
                    <Form.Label>City</Form.Label>
                    <Form.Control
                      placeholder="City"
                      {...register('city')}
                      isInvalid={!!errors.city}
                    />
                    <Form.Control.Feedback type="invalid">{errors.city?.message}</Form.Control.Feedback>
                  </div>

                  <div className="col-md-6">
                    <Form.Label>Required By</Form.Label>
                    <Form.Control
                      type="date"
                      {...register('required_date')}
                      isInvalid={!!errors.required_date}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <Form.Control.Feedback type="invalid">{errors.required_date?.message}</Form.Control.Feedback>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <Button type="submit" variant="primary" className="flex-fill py-3" disabled={isSubmitting}>
                    {isSubmitting ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Submit Request'}
                  </Button>
                  <Link to="/requests" className="btn btn-outline flex-fill py-3 d-flex align-items-center justify-content-center">
                    Cancel
                  </Link>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}