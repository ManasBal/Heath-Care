import api from './api';
export const searchService = {
  search: (q, type) => api.get('/search', { params: { q, type } }),
};
