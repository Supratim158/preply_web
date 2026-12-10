import api from './api';

export const authService = {
  register: async ({ name, email, password }) => {
    const { data } = await api.post('/register', { name, email, password });
    return data;
  },

  login: async ({ email, password }) => {
    const { data } = await api.post('/login', { email, password });
    return data;
  },

  googleLogin: async (payload) => {
    const { data } = await api.post('/google-login', payload);
    return data;
  },

  verifyOtp: async ({ email, otp }) => {
    const { data } = await api.post('/verify-otp', { email, otp });
    return data;
  },

  resendOtp: async ({ email }) => {
    const { data } = await api.post('/resend-otp', { email });
    return data;
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    const { data } = await api.put('/change-password', {
      currentPassword,
      newPassword,
    });
    return data;
  },
};
