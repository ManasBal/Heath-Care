import api from './api';
export const ambulanceService = {
  getAll: (params) => api.get('/ambulances', { params }),
  getOne: (id) => api.get(`/ambulances/${id}`),
  create: (data) => api.post('/ambulances', data),
  update: (id, data) => api.put(`/ambulances/${id}`, data),
  delete: (id) => api.delete(`/ambulances/${id}`),
};
