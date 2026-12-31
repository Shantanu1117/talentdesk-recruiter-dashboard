import { api } from './api';

export const activityService = {
  async list(params = {}) {
    const { data } = await api.get('/activity', { params });
    return {
      activities: data.data.activities,
      meta: data.meta
    };
  },
  async listByCandidate(candidateId) {
    const { data } = await api.get(`/candidates/${candidateId}/activity`);
    return data.data.activities;
  }
};
