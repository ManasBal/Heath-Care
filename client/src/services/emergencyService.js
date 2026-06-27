import api from './api';
export const emergencyService = {
  getContacts: () => api.get('/emergency/contacts'),
  requestAmbulance: (data) => api.post('/emergency/ambulance-request', data),
};
