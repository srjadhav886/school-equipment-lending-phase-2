import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  createUser: (data) => api.post('/auth/create-user', data),
  adminRegister: (data) => api.post('/auth/admin/register', data),
  adminLogin: (data) => api.post('/auth/admin/login', data),
};

// Equipment API
export const equipmentAPI = {
  getAll: (params) => api.get('/equipment', { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  create: (data) => {
    // Axios automatically handles FormData and sets Content-Type with boundary
    return api.post('/equipment', data);
  },
  update: (id, data) => {
    // Axios automatically handles FormData and sets Content-Type with boundary
    return api.put(`/equipment/${id}`, data);
  },
  delete: (id) => api.delete(`/equipment/${id}`),
};

// Requests API
export const requestsAPI = {
  getAll: () => api.get('/requests'),
  getById: (id) => api.get(`/requests/${id}`),
  create: (data) => api.post('/requests', data),
  approve: (id) => api.put(`/requests/${id}/approve`),
  reject: (id) => api.put(`/requests/${id}/reject`),
  issue: (id) => api.put(`/requests/${id}/issue`),
  return: (id) => api.put(`/requests/${id}/return`),
};

export default api;

