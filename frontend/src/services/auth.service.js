import api, { setCsrfToken } from './api';

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data.data.user;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data.data?.csrfToken) {
      setCsrfToken(data.data.csrfToken);
    }
    return data.data.user;
  },

  async refresh() {
    const { data } = await api.post('/auth/refresh');
    if (data.data?.csrfToken) {
      setCsrfToken(data.data.csrfToken);
    }
    return data.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setCsrfToken(null);
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/users/me', payload);
    return data.data.user;
  },
};
