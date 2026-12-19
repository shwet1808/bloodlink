import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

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
    if (error.response?.status === 401) {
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
  recordDonation: (data) => api.post('/admin/donations', data),
  listDonations: () => api.get('/admin/donations')
};

export default api;