import { api } from './api';

export const candidateService = {
  async list(params = {}) {
    const cleaned = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        cleaned[key] = value;
      }
    }
    const { data } = await api.get('/candidates', { params: cleaned });
    return {
      candidates: data.data.candidates,
      filters: data.data.filters,
      meta: data.meta
    };
  },
  async getById(id) {
    const { data } = await api.get(`/candidates/${id}`);
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/candidates', payload);
    return data.data.candidate;
  },
  async update(id, payload) {
    const { data } = await api.put(`/candidates/${id}`, payload);
    return data.data.candidate;
  },
  async updateStatus(id, status, reason = '') {
    const { data } = await api.patch(`/candidates/${id}/status`, { status, reason });
    return data.data.candidate;
  },
  async evaluate(id, payload) {
    const { data } = await api.patch(`/candidates/${id}/evaluate`, payload);
    return data.data.candidate;
  },
  async saveScorecard(id, payload) {
    const { data } = await api.patch(`/candidates/${id}/scorecard`, payload);
    return data.data.candidate;
  },
  async bulkUpdateStatus(ids, status, reason = '') {
    const { data } = await api.patch('/candidates/bulk-status', { ids, status, reason });
    return data.data;
  },
  async remove(id) {
    const { data } = await api.delete(`/candidates/${id}`);
    return data;
  },
  async fetchResumeBlob(id, inline = false) {
    const response = await api.get(`/candidates/${id}/resume`, {
      params: inline ? { inline: 'true' } : undefined,
      responseType: 'blob'
    });
    return response.data;
  }
};
