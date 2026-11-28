import api from './api';

export const mediaService = {
  async upload(file, purpose = 'general') {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('purpose', purpose);

    const { data } = await api.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.data.media;
  },

  async list() {
    const { data } = await api.get('/media');
    return data.data.media;
  },

  async remove(mediaId) {
    const { data } = await api.delete(`/media/${mediaId}`);
    return data;
  },
};
