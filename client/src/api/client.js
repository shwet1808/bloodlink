import axios from 'axios';

const api = axios.create({
  // Use VITE_API_URL for cross-origin deployments; fall back to the same-origin /api path.
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // Fail fast instead of hanging the UI when the API is unreachable.
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach the stored JWT to every outgoing API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
    // Skip redirect for login/register 401s so the form can show its error.
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me')
};

export const donorApi = {
  getMe: () => api.get('/donors/me'),
  updateMe: (data) => api.put('/donors/me', data),
  getDonations: () => api.get('/donors/me/donations'),
  getMatchingRequests: () => api.get('/donors/matching-requests'),
  search: (params) => api.get('/donors/search', { params })
};

export const bloodBankApi = {
  list: (params) => api.get('/blood-banks', { params }),
  getStock: (params) => api.get('/blood-banks/stock', { params }),
  getApprovalOptions: (params) => api.get('/blood-banks/approval-options', { params }),
  create: (data) => api.post('/blood-banks', data),
  update: (id, data) => api.put(`/blood-banks/${id}`, data),
  delete: (id) => api.delete(`/blood-banks/${id}`),
  updateStock: (bankId, data) => api.put(`/blood-banks/stock/${bankId}`, data)
};

export const requestApi = {
  create: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests/me'),
  listAll: (params) => api.get('/requests', { params }),
  updateStatus: (id, data) => api.put(`/requests/${id}/status`, data)
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  listDonors: () => api.get('/admin/donors'),
  listRequesters: () => api.get('/admin/requesters'),
  recordDonation: (data) => api.post('/admin/donations', data),
  listDonations: () => api.get('/admin/donations')
};

export default api;