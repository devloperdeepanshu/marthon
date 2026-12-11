import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';
const ASSET_BASE_URL = process.env.REACT_APP_ASSET_BASE_URL || '';

export const resolveAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  return `${ASSET_BASE_URL}${path}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Accommodates Render free-tier cold starts
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('marathon_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      const isLoginRequest = error.config?.url?.includes('/auth/login');
      if (!isLoginRequest) {
        localStorage.removeItem('marathon_admin_token');
        localStorage.removeItem('marathon_admin_user');
      }
    }
    return Promise.reject(error);
  }
);

export const eventApi = {
  getEvent: () => api.get('/event').then((r) => r.data)
};

export const participantApi = {
  register: (payload) => api.post('/participants/register', payload).then((r) => r.data)
};

export const analyticsApi = {
  trackVisit: (payload) => api.post('/analytics/visit', payload).then((r) => r.data),
  getPublicVisits: () => api.get('/analytics/visits').then((r) => r.data)
};

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data)
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getParticipants: (params) => api.get('/admin/participants', { params }).then((r) => r.data),
  getParticipantById: (id) => api.get(`/admin/participants/${id}`).then((r) => r.data),
  updateParticipant: (id, payload) =>
    api.put(`/admin/participants/${id}`, payload).then((r) => r.data),
  deleteParticipant: (id) => api.delete(`/admin/participants/${id}`).then((r) => r.data),
  updateEvent: (payload) => api.put('/admin/event', payload).then((r) => r.data),
  uploadEventImage: (formData) =>
    api
      .post('/admin/event/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      .then((r) => r.data)
};

export default api;
