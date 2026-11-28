import api from './api';

export const portfolioService = {
  async create(payload) {
    const { data } = await api.post('/portfolios', payload);
    return data.data.portfolio;
  },

  async getMe() {
    const { data } = await api.get('/portfolios/me');
    return data.data.portfolio;
  },

  async updateMe(payload) {
    const { data } = await api.patch('/portfolios/me', payload);
    return data.data.portfolio;
  },

  async deleteMe() {
    const { data } = await api.delete('/portfolios/me');
    return data;
  },

  async publish() {
    const { data } = await api.post('/publishing/publish');
    return data.data;
  },

  async unpublish() {
    const { data } = await api.post('/publishing/unpublish');
    return data.data;
  },

  async getPublishingStatus() {
    const { data } = await api.get('/publishing/status');
    return data.data;
  },
};
