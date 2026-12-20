import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { BLOOD_GROUPS } from '../utils/format';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().min(10, 'Phone must be at least 10 digits').max(15),
  city: z.string().min(2, 'City is required').max(40),
  role: z.enum(['donor', 'requester']),
  blood_group: z.enum(BLOOD_GROUPS).optional(),
  age: z.number().int().min(18).max(65).optional(),
  gender: z.string().min(1).max(10).optional()
}).refine(data => {
  if (data.role === 'donor') {
    return data.blood_group && data.age && data.gender;
  }
  return true;
}, { message: 'Donor requires blood group, age, and gender', path: ['role'] });

export function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'requester' ? 'requester' : 'donor';
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const [error, setError] = useState('');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: initialRole },
    // Unregister hidden donor fields when switching to requester role.
    shouldUnregister: true
  });

  const role = watch('role');
  const showDonorFields = role === 'donor';

  const onSubmit = async (data) => {
    setError('');
    try {
      const payload = data.role === 'donor'
        ? data
        : { name: data.name, email: data.email, password: data.password, phone: data.phone, city: data.city, role: data.role };
      const user = await registerUser(payload);
      showToast('Registration successful!', 'success');
      navigate(user.role === 'donor' ? '/donor' : '/search-donors');
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      showToast(message, 'error');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-4 py-5">
      <div className="w-100" style={{ maxWidth: 480 }}>
        <div className="text-center mb-4">
          <Link to="/" className="sidebar-brand text-decoration-none d-inline-flex">
            <i className="bi bi-droplet-fill"></i>
            <span>HemoLink</span>
          </Link>
          <h2 className="mt-3 fw-bold">Create Account</h2>
          <p className="text-muted">Join the life-saving network</p>
        </div>

        <div className="card">
          <div className="card-body p-4">
            {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

            <Form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="row g-3">
                <div className="col-12">
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    placeholder="John Doe"
                    {...register('name')}
                    isInvalid={!!errors.name}
                  />
                  <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
                </div>

                <div className="col-12">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="you@example.com"
                    {...register('email')}
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
                </div>

                <div className="col-12">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="••••••••"
                    {...register('password')}
                    isInvalid={!!errors.password}
                  />
                  <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                  <Form.Text>At least 8 characters</Form.Text>
                </div>

                <div className="col-12">
                  <Form.Label>Phone</Form.Label>
                  <Form.Control
                    placeholder="+91 98765 43210"
                    {...register('phone')}
                    isInvalid={!!errors.phone}
                  />
                  <Form.Control.Feedback type="invalid">{errors.phone?.message}</Form.Control.Feedback>
                </div>

                <div className="col-12">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    placeholder="Your city"
                    {...register('city')}
                    isInvalid={!!errors.city}
                  />
                  <Form.Control.Feedback type="invalid">{errors.city?.message}</Form.Control.Feedback>
                </div>

                <div className="col-12">
                  <Form.Label>Register As</Form.Label>
                  <Form.Select {...register('role')} isInvalid={!!errors.role}>
                    <option value="donor">Blood Donor</option>
                    <option value="requester">Blood Requester (Patient/Hospital)</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.role?.message}</Form.Control.Feedback>
                </div>

                {showDonorFields && (
                  <>
                    <div className="col-md-6">
                      <Form.Label>Blood Group</Form.Label>
                      <Form.Select {...register('blood_group')} isInvalid={!!errors.blood_group}>
                        <option value="">Select blood group</option>
                        {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{errors.blood_group?.message}</Form.Control.Feedback>
                    </div>

                    <div className="col-md-6">
                      <Form.Label>Age</Form.Label>
                      <Form.Control
                        type="number"
                        min={18}
                        max={65}
                        placeholder="25"
                        {...register('age', { valueAsNumber: true })}
                        isInvalid={!!errors.age}
                      />
                      <Form.Control.Feedback type="invalid">{errors.age?.message}</Form.Control.Feedback>
                    </div>

                    <div className="col-12">
                      <Form.Label>Gender</Form.Label>
                      <Form.Select {...register('gender')} isInvalid={!!errors.gender}>
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">{errors.gender?.message}</Form.Control.Feedback>
                    </div>
                  </>
                )}
              </div>

              {errors.role && <Alert variant="danger" className="mt-3">{errors.role.message}</Alert>}

              <Button type="submit" className="btn-primary w-100 py-3 mt-3" disabled={isSubmitting}>
                {isSubmitting ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Create Account'}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <p className="text-muted mb-0">Already have an account? <Link to="/login" className="fw-medium">Sign In</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}