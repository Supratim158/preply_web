import api from './api';

export const interviewService = {
  startInterview: async ({ file, targetRole, jobDescription = '', experienceLevel }) => {
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('targetRole', targetRole);
    formData.append('experienceLevel', experienceLevel);
    if (jobDescription) {
      formData.append('jobDescription', jobDescription);
    }

    const { data } = await api.post('/api/interview/start', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  submitAnswer: async (interviewId, { audioBlob, recordingStartedAt, recordingEndedAt }) => {
    const formData = new FormData();
    const ext = audioBlob.type?.includes('mp4') ? 'm4a' : 'webm';
    formData.append('audio', audioBlob, `answer.${ext}`);
    formData.append('recordingStartedAt', recordingStartedAt);
    formData.append('recordingEndedAt', recordingEndedAt);

    const { data } = await api.post(`/api/interview/${interviewId}/answer`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  getCurrentQuestion: async (interviewId) => {
    const { data } = await api.get(`/api/interview/${interviewId}/current`);
    return data;
  },

  getResult: async (interviewId) => {
    const { data } = await api.get(`/api/interview/${interviewId}/result`);
    return data;
  },

  getHistory: async () => {
    const { data } = await api.get('/api/interview/history');
    return data;
  },

  getInsights: async (refresh = false) => {
    const { data } = await api.get(`/api/interview/insights${refresh ? '?refresh=true' : ''}`);
    return data;
  },

  cancelInterview: async (interviewId) => {
    const { data } = await api.post(`/api/interview/${interviewId}/cancel`);
    return data;
  },
};
