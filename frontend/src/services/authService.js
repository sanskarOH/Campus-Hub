import api from './api';

export const authService = {
  async signup(data) {
    const res = await api.post('/auth/signup', data);
    return res.data;
  },

  async login(data) {
    const res = await api.post('/auth/login', data);
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  saveSession(token, user) {
    localStorage.setItem('campus_hub_token', token);
    localStorage.setItem('campus_hub_user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('campus_hub_token');
    localStorage.removeItem('campus_hub_user');
  },

  getStoredUser() {
    try {
      const user = localStorage.getItem('campus_hub_user');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('campus_hub_token');
  },
};
