import api from './api';

export const profileService = {
  getProfile: async () => {
    const { data } = await api.get('/api/users');
    return data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.put('/api/users', payload);
    return data;
  },

  deleteAccount: async () => {
    const { data } = await api.delete('/api/users');
    return data;
  },
};
