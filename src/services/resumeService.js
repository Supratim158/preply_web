import api from './api';

export const resumeService = {
  startSession: async ({ atsResumeId, file, targetRole, jobDescription = '' }) => {
    if (file) {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('targetRole', targetRole);
      if (jobDescription) formData.append('jobDescription', jobDescription);
      const { data } = await api.post('/api/ai-resume/start', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    }

    const { data } = await api.post('/api/ai-resume/start', {
      atsResumeId,
      targetRole,
      jobDescription,
    });
    return data;
  },

  startInterview: async (sessionId) => {
    const { data } = await api.post(`/api/ai-resume/interview/start/${sessionId}`);
    return data;
  },

  getInterviewProgress: async (sessionId) => {
    const { data } = await api.get(`/api/ai-resume/interview/${sessionId}`);
    return data;
  },

  submitInterviewAnswer: async (sessionId, { answer, questionId }) => {
    const { data } = await api.post(`/api/ai-resume/interview/answer/${sessionId}`, {
      answer,
      questionId,
    });
    return data;
  },

  generateOptimizedResume: async (sessionId) => {
    const { data } = await api.post(`/api/ai-resume/generate/${sessionId}`);
    return data;
  },

  getSessionDetails: async (sessionId) => {
    const { data } = await api.get(`/api/ai-resume/session/${sessionId}`);
    return data;
  },

  downloadOptimizedPdf: async (sessionId) => {
    const response = await api.get(`/api/ai-resume/download/${sessionId}`, {
      responseType: 'blob',
    });
    return response;
  },

  deleteSession: async (sessionId) => {
    const { data } = await api.delete(`/api/ai-resume/session/${sessionId}`);
    return data;
  },

  getHistory: async () => {
    const { data } = await api.get('/api/ai-resume/history');
    return data;
  },
};
