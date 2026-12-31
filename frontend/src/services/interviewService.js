import { api } from './api';

export const interviewService = {
  async list(params = {}) {
    const cleaned = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        cleaned[key] = value;
      }
    }
    const { data } = await api.get('/interviews', { params: cleaned });
    return {
      interviews: data.data.interviews,
      counts: data.data.counts,
      meta: data.meta
    };
  },
  async create(payload) {
    const { data } = await api.post('/interviews', payload);
    return data.data.interview;
  },
  async update(id, payload) {
    const { data } = await api.put(`/interviews/${id}`, payload);
    return data.data.interview;
  },
  async remove(id) {
    const { data } = await api.delete(`/interviews/${id}`);
    return data;
  }
};
