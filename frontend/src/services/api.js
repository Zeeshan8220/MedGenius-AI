import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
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

export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  me: () => api.get('/auth/me/'),
};

export const patientsAPI = {
  list: () => api.get('/clinical/patients/'),
  create: (data) => api.post('/clinical/patients/', data),
  get: (id) => api.get(`/clinical/patients/${id}/`),
  update: (id, data) => api.put(`/clinical/patients/${id}/`, data),
  delete: (id) => api.delete(`/clinical/patients/${id}/`),
};

export const visitsAPI = {
  list: () => api.get('/clinical/visits/'),
  create: (data) => api.post('/clinical/visits/', data),
  get: (id) => api.get(`/clinical/visits/${id}/`),
};

export const aiAPI = {
  summary: (data) => api.post('/clinical/ai/summary/', data),
  drugCheck: (data) => api.post('/clinical/ai/drug-check/', data),
  diagnosis: (data) => api.post('/clinical/ai/diagnosis/', data),
  prescription: (data) => api.post('/clinical/ai/prescription/', data),
};

export const dashboardAPI = {
  stats: () => api.get('/clinical/dashboard/'),
};

export default api;
