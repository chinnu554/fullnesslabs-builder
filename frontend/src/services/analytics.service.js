import api from './api';

export const analyticsService = {
  async getDaily(days = 30) {
    const { data } = await api.get('/analytics/me', { params: { days } });
    return data.data;
  },

  async getOverview() {
    const { data } = await api.get('/analytics/me/overview');
    return data.data;
  },
};
