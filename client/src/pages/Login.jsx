import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Alert } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setError('');
    try {
      const user = await login(data.email, data.password);
      showToast('Welcome back!', 'success');
      const target = user.role === 'admin' ? '/admin' : user.role === 'donor' ? '/donor' : '/search-donors';
      navigate(target);
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      showToast(message, 'error');
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center px-4 py-5">
      <div className="w-100" style={{ maxWidth: 420 }}>
        <div className="text-center mb-4">
          <Link to="/" className="sidebar-brand text-decoration-none d-inline-flex">
            <i className="bi bi-droplet-fill"></i>
            <span>HemoLink</span>
          </Link>
          <h2 className="mt-3 fw-bold">Welcome Back</h2>
          <p className="text-muted">Sign in to your account</p>
        </div>

        <div className="card">
          <div className="card-body p-4">
            {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

            <Form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  isInvalid={!!errors.email}
                  autoComplete="email"
                />
                <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
              </div>

              <div className="mb-3">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  isInvalid={!!errors.password}
                  autoComplete="current-password"
                />
                <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
              </div>

              <Button type="submit" className="btn-primary w-100 py-3" disabled={isSubmitting}>
                {isSubmitting ? <span className="spinner-border spinner-border-sm" role="status" /> : 'Sign In'}
              </Button>
            </Form>

            <div className="text-center mt-4">
              <p className="text-muted mb-0">Don't have an account? <Link to="/register" className="fw-medium">Register</Link></p>
            </div>
          </div>
        </div>

        <div className="text-center mt-3 text-muted small">
          <p className="mb-1"><strong>Demo Accounts:</strong></p>
          <p className="mb-0">admin@hemolink.local / Admin@12345</p>
          <p className="mb-0">donor1@hemolink.local / Donor@12345</p>
          <p className="mb-0">requester1@hemolink.local / Requester@12345</p>
        </div>
      </div>
    </div>
  );
}