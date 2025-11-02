import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect to login if we're already on the login page or if it's a login/register request
    const isAuthRequest = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/register';
    
    if (error.response?.status === 401 && !isAuthRequest && !isLoginPage) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (email: string, password: string, profileData?: any) =>
    api.post('/auth/register', { email, password, profileData }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post(`/auth/reset-password/${token}`, { password }),
};

// Profile API
export const profileAPI = {
  get: () => api.get('/profile'),
  update: (data: any) => api.put('/profile', data),
};

// Fitness API
export const fitnessAPI = {
  getActivities: (params?: any) => api.get('/fitness-activities', { params }),
  getActivity: (id: string) => api.get(`/fitness-activities/${id}`),
  logActivity: (data: any) => api.post('/fitness-activities', data),
  updateActivity: (id: string, data: any) => api.put(`/fitness-activities/${id}`, data),
  deleteActivity: (id: string) => api.delete(`/fitness-activities/${id}`),
  getGoals: () => api.get('/fitness-goals'),
  setGoals: (goals: any[]) => api.post('/fitness-goals', { goals }),
  updateGoals: (goals: any[]) => api.put('/fitness-goals', { goals }),
  deleteGoals: () => api.delete('/fitness-goals'),
};

// Vital Signs API
export const vitalSignsAPI = {
  getVitalSigns: (params?: any) => api.get('/vital-signs', { params }),
  getVitalSign: (id: string) => api.get(`/vital-signs/${id}`),
  recordVitalSign: (data: any) => api.post('/vital-signs', data),
  updateVitalSign: (id: string, data: any) => api.put(`/vital-signs/${id}`, data),
  deleteVitalSign: (id: string) => api.delete(`/vital-signs/${id}`),
};

// Vital Sign Reminders API
export const vitalSignRemindersAPI = {
  getReminders: () => api.get('/vital-sign-reminders'),
  getReminder: (id: string) => api.get(`/vital-sign-reminders/${id}`),
  createReminder: (data: any) => api.post('/vital-sign-reminders', data),
  updateReminder: (id: string, data: any) => api.put(`/vital-sign-reminders/${id}`, data),
  deleteReminder: (id: string) => api.delete(`/vital-sign-reminders/${id}`),
};

// Notifications API
export const notificationsAPI = {
  getNotifications: (params?: any) => api.get('/notifications', { params }),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
  getAlerts: (params?: any) => api.get('/notifications/alerts/list', { params }),
  acknowledgeAlert: (id: string) => api.put(`/notifications/alerts/${id}/acknowledge`),
};

// Recommendations API
export const recommendationsAPI = {
  get: (params?: any) => api.get('/recommendations', { params }),
  generate: () => api.post('/recommendations/generate'),
  update: (id: string, status: string) => api.put(`/recommendations/${id}`, { status }),
  delete: (id: string) => api.delete(`/recommendations/${id}`),
};

// Appointments API
export const appointmentsAPI = {
  get: (params?: any) => api.get('/appointments', { params }),
  getAppointment: (id: string) => api.get(`/appointments/${id}`),
  create: (data: any) => api.post('/appointments', data),
  update: (id: string, data: any) => api.put(`/appointments/${id}`, data),
  delete: (id: string) => api.delete(`/appointments/${id}`),
  sendMessage: (id: string, data: any) => api.post(`/appointments/${id}/messages`, data),
};

// Healthcare Providers API
export const providersAPI = {
  get: (params?: any) => api.get('/healthcare-providers', { params }),
  getProvider: (id: string) => api.get(`/healthcare-providers/${id}`),
  getMessages: (id: string) => api.get(`/healthcare-providers/${id}/messages`),
  sendMessage: (id: string, data: any) => api.post(`/healthcare-providers/${id}/messages`, data),
};

// Educational Resources API
export const resourcesAPI = {
  get: (params?: any) => api.get('/educational-resources', { params }),
  getResource: (id: string) => api.get(`/educational-resources/${id}`),
  getRecommended: () => api.get('/educational-resources/recommended'),
  save: (id: string, notes?: string) => api.post(`/educational-resources/${id}/save`, { notes }),
  getSaved: () => api.get('/educational-resources/saved'),
  removeSaved: (id: string) => api.delete(`/educational-resources/${id}/save`),
  rate: (id: string, rating: number, review?: string) => api.post(`/educational-resources/${id}/rate`, { rating, review }),
  getReviews: (id: string, params?: any) => api.get(`/educational-resources/${id}/reviews`, { params }),
  getMyRating: (id: string) => api.get(`/educational-resources/${id}/my-rating`),
  createDiscussion: (id: string, content: string) => api.post(`/educational-resources/${id}/discussions`, { content }),
  getDiscussions: (id: string, params?: any) => api.get(`/educational-resources/${id}/discussions`, { params }),
  replyDiscussion: (discussionId: string, content: string) => api.post(`/educational-resources/discussions/${discussionId}/reply`, { content }),
  likeDiscussion: (discussionId: string) => api.post(`/educational-resources/discussions/${discussionId}/like`),
};

// Dashboard API
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
  updatePreferences: (preferences: any) => api.put('/dashboard/preferences', preferences),
  getStats: () => api.get('/dashboard/stats'),
};

export default api;

