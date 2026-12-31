import { api } from './api';

export const presetService = {
  async list() {
    const { data } = await api.get('/filter-presets');
    return data.data.presets;
  },
  async create(payload) {
    const { data } = await api.post('/filter-presets', payload);
    return data.data.preset;
  },
  async remove(id) {
    const { data } = await api.delete(`/filter-presets/${id}`);
    return data;
  }
};
