import api from './api';
export const pharmacyService = {
  getAll: (params) => api.get('/pharmacies', { params }),
  getOne: (id) => api.get(`/pharmacies/${id}`),
  getNearby: (params) => api.get('/pharmacies/nearby', { params }),
  create: (data) => api.post('/pharmacies', data),
  update: (id, data) => api.put(`/pharmacies/${id}`, data),
  delete: (id) => api.delete(`/pharmacies/${id}`),
};
