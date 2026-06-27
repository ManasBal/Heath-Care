import api from './api';

export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyAppointments: (params) => api.get('/appointments/my', { params }),
  getOne: (id) => api.get(`/appointments/${id}`),
  cancel: (id, reason) => api.patch(`/appointments/${id}/cancel`, { reason }),
  updateStatus: (id, data) => api.patch(`/appointments/${id}/status`, data),
  getAll: (params) => api.get('/appointments', { params }),
};
