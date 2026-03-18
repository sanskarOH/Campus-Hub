import api from './api';

export const registrationService = {
  async register(eventId) {
    const res = await api.post(`/registrations/${eventId}`);
    return res.data;
  },

  async cancel(eventId) {
    const res = await api.delete(`/registrations/${eventId}`);
    return res.data;
  },

  async getMyRegistrations() {
    const res = await api.get('/registrations/my');
    return res.data;
  },

  async getStatus(eventId) {
    const res = await api.get(`/registrations/status/${eventId}`);
    return res.data;
  },
};
