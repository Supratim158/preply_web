import api from './api';

export const atsService = {
  analyzeResume: async ({ file, targetRole, jobDescription = '', onUploadProgress }) => {
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('targetRole', targetRole);
    if (jobDescription) {
      formData.append('jobDescription', jobDescription);
    }

    const { data } = await api.post('/api/ats/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
    return data;
  },

  getHistory: async () => {
    const { data } = await api.get('/api/ats/history');
    return data;
  },

  getResult: async (id) => {
    const { data } = await api.get(`/api/ats/result/${id}`);
    return data;
  },
};
