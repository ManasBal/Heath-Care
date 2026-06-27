import api from './api';
export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  approveEntity: (type, id, action) => api.patch(`/admin/approve/${type}/${id}`, { action }),
  getContributions: (params) => api.get('/admin/contributions', { params }),
  reviewContribution: (id, data) => api.patch(`/admin/contributions/${id}`, data),
  getEmergencyContacts: () => api.get('/admin/emergency-contacts'),
  createEmergencyContact: (data) => api.post('/admin/emergency-contacts', data),
  updateEmergencyContact: (id, data) => api.put(`/admin/emergency-contacts/${id}`, data),
  deleteEmergencyContact: (id) => api.delete(`/admin/emergency-contacts/${id}`),
  getReviews: (params) => api.get('/admin/reviews', { params }),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};
