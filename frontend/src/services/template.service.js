import api from './api';

export const templateService = {
  async list() {
    const { data } = await api.get('/templates');
    return data.data.templates;
  },

  async getBySlug(slug) {
    const { data } = await api.get(`/templates/${slug}`);
    return data.data.template;
  },

  async selectTemplate(templateId) {
    const { data } = await api.patch('/portfolios/template', { templateId });
    return data.data;
  },
};
