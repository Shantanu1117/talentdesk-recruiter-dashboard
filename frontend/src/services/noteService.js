import { api } from './api';

export const noteService = {
  async listByCandidate(candidateId) {
    const { data } = await api.get(`/candidates/${candidateId}/notes`);
    return data.data.notes;
  },
  async create(candidateId, payload) {
    const { data } = await api.post(`/candidates/${candidateId}/notes`, payload);
    return data.data.note;
  },
  async update(noteId, payload) {
    const { data } = await api.put(`/notes/${noteId}`, payload);
    return data.data.note;
  },
  async remove(noteId) {
    const { data } = await api.delete(`/notes/${noteId}`);
    return data;
  }
};
