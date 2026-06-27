import api from './api';

export const hospitalService = {
  getAll: (params) => api.get('/hospitals', { params }),
  getOne: (id) => api.get(`/hospitals/${id}`),
  getNearby: (params) => api.get('/hospitals/nearby', { params }),
  create: (data) => api.post('/hospitals', data),
  update: (id, data) => api.put(`/hospitals/${id}`, data),
  delete: (id) => api.delete(`/hospitals/${id}`),
  updateBeds: (id, data) => api.patch(`/hospitals/${id}/beds`, data),
  getStats: () => api.get('/hospitals/stats'),
};
