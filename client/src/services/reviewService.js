import api from './api';
export const reviewService = {
  create: (data) => api.post('/reviews', data),
  getForEntity: (type, id, params) => api.get(`/reviews/${type}/${id}`, { params }),
  delete: (id) => api.delete(`/reviews/${id}`),
};
