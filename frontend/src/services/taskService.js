import { api } from './api';

export const taskService = {
  async list(params = {}) {
    const { data } = await api.get('/tasks', { params });
    return data.data;
  },
  async create(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },
  async update(id, payload) {
    const { data } = await api.patch(`/tasks/${id}`, payload);
    return data.data.task;
  },
  async remove(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  }
};
