import { api } from './api';

export const dashboardService = {
  async getOverview(params = {}) {
    const { data } = await api.get('/dashboard/overview', { params });
    return data.data;
  },
  async getAnalytics(params = {}) {
    const { data } = await api.get('/dashboard/analytics', { params });
    return data.data;
  }
};
