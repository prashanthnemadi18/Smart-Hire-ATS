import axios from 'axios';

export const API_URL = (process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000').replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'token';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthEndpoint = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register');
    if (error.response?.status === 401 && !isAuthEndpoint && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
  me: () => api.get('/auth/me'),
};

export const jobsApi = {
  list: (params) => api.get('/jobs', { params }),
  get: (jobId) => api.get(`/jobs/${jobId}`),
  create: (payload) => api.post('/jobs', payload),
  update: (jobId, payload) => api.put(`/jobs/${jobId}`, payload),
  updateStatus: (jobId, status) => api.put(`/jobs/${jobId}/status`, { status }),
  remove: (jobId) => api.delete(`/jobs/${jobId}`),
};

export const candidateApi = {
  getProfile: () => api.get('/candidate/profile'),
  updateProfile: (payload) => api.put('/candidate/profile', payload),
  uploadResume: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/candidate/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  getApplications: () => api.get('/candidate/applications'),
  getAnalytics: () => api.get('/candidate/analytics'),
};

export const applicationsApi = {
  apply: (formData, onUploadProgress) =>
    api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
};

export const hrApi = {
  getJobs: () => api.get('/hr/jobs'),
  getAnalytics: () => api.get('/hr/analytics'),
  getJobApplications: (jobId) => api.get(`/hr/applications/${jobId}`),
  updateApplicationStatus: (applicationId, status) =>
    api.put(`/hr/applications/${applicationId}/status`, { status }),
  downloadResume: (candidateId, jobId) =>
    api.get(`/hr/download-resume/${candidateId}`, {
      params: { job_id: jobId },
      responseType: 'blob',
    }),
};

export default api;
