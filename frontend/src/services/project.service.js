import api from './api';

export const projectService = {
  async list() {
    const { data } = await api.get('/projects');
    return data.data.projects;
  },

  async create(payload) {
    const { data } = await api.post('/projects', payload);
    return data.data.project;
  },

  async update(projectId, payload) {
    const { data } = await api.patch(`/projects/${projectId}`, payload);
    return data.data.project;
  },

  async remove(projectId) {
    const { data } = await api.delete(`/projects/${projectId}`);
    return data;
  },
};
