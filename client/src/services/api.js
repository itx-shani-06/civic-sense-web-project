import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cs_token');
      localStorage.removeItem('cs_user');
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const reportApi = {
  list: (params) => api.get('/reports', { params }).then((r) => r.data),
  get: (id) => api.get(`/reports/${id}`).then((r) => r.data),
  create: (formData) =>
    api
      .post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
  upvote: (id) => api.patch(`/reports/${id}/upvote`).then((r) => r.data),
  updateStatus: (id, status) =>
    api.patch(`/reports/${id}/status`, { status }).then((r) => r.data),
  remove: (id) => api.delete(`/reports/${id}`).then((r) => r.data),
  leaderboard: (limit = 5) =>
    api.get('/reports/leaderboard/top', { params: { limit } }).then((r) => r.data),
};

export default api;
