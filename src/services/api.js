import axios from 'axios';

// Base URL for API
const API_URL = import.meta.env.VITE_API_URL || '/api';
// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true'  // Skip ngrok browser warning
  }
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Language API
export const languageAPI = {
  // Get all languages
  getAll: () => api.get('/admin/languages'),
  
  // Get language statistics
  getStats: () => api.get('/admin/languages/stats'),
  
  // Get single language
  getById: (id) => api.get(`/admin/languages/${id}`),
  
  // Create language
  create: (data) => api.post('/admin/languages', data),
  
  // Update language
  update: (id, data) => api.put(`/admin/languages/${id}`, data),
  
  // Delete language
  delete: (id) => api.delete(`/admin/languages/${id}`),
  
  // Set as default
  setDefault: (id) => api.post(`/admin/languages/${id}/set-default`),
  
  // Reorder languages
  reorder: (languageIds) => api.put('/admin/languages/reorder', { languageIds }),
};

// Translation API
export const translationAPI = {
  // Get all translations for a post
  getPostTranslations: (postId) => 
    api.get(`/admin/posts/${postId}/translations`),
  
  // Save post translation (manual)
  savePostTranslation: (postId, languageCode, data) => 
    api.put(`/admin/posts/${postId}/translations/${languageCode}`, data),
  
  // Auto-translate post
  autoTranslatePost: (postId, languageCode) => 
    api.post(`/admin/posts/${postId}/translations/${languageCode}/auto-translate`),
  
  // Delete post translation
  deletePostTranslation: (postId, languageCode) => 
    api.delete(`/admin/posts/${postId}/translations/${languageCode}`),
  
  // Get all translations for a page
  getPageTranslations: (pageId) => 
    api.get(`/admin/pages/${pageId}/translations`),
  
  // Save page translation (manual)
  savePageTranslation: (pageId, languageCode, data) => 
    api.put(`/admin/pages/${pageId}/translations/${languageCode}`, data),
  
  // Auto-translate page
  autoTranslatePage: (pageId, languageCode) => 
    api.post(`/admin/pages/${pageId}/translations/${languageCode}/auto-translate`),
  
  // Delete page translation
  deletePageTranslation: (pageId, languageCode) => 
    api.delete(`/admin/pages/${pageId}/translations/${languageCode}`),
  
  // Bulk auto-translate
  bulkAutoTranslate: (postIds, targetLanguages) => 
    api.post('/admin/posts/bulk-translate', { postIds, targetLanguages }),
  
  // Get translation statistics
  getStats: () => api.get('/admin/translations/stats'),
};

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/admin/auth/login', { email, password }),
  logout: () => api.post('/admin/auth/logout'),
  getMe: () => api.get('/admin/auth/me'),
  updateProfile: (data) => api.put('/admin/auth/updatedetails', data),
  updatePassword: (data) => api.put('/admin/auth/updatepassword', data),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/admin/dashboard/stats'),
};

// Posts API
export const postsAPI = {
  getAll: (params) => api.get('/admin/posts', { params }),
  getById: (id) => api.get(`/admin/posts/${id}`),
  create: (data) => api.post('/admin/posts', data),
  update: (id, data) => api.put(`/admin/posts/${id}`, data),
  delete: (id) => api.delete(`/admin/posts/${id}`),
  bulkDelete: (ids) => api.post('/admin/posts/bulk-delete', { ids }),
  getStats: () => api.get('/admin/posts/stats'),
};

// Pages API
export const pagesAPI = {
  getAll: (params) => api.get('/admin/pages', { params }),
  getById: (id) => api.get(`/admin/pages/${id}`),
  create: (data) => api.post('/admin/pages', data),
  update: (id, data) => api.put(`/admin/pages/${id}`, data),
  delete: (id) => api.delete(`/admin/pages/${id}`),
  getTemplates: () => api.get('/admin/pages/templates'),
  getDropdown: () => api.get('/admin/pages/dropdown'),
};

// Media API
export const mediaAPI = {
  getAll: (params) => api.get('/admin/media', { params }),
  getById: (id) => api.get(`/admin/media/${id}`),
  upload: (formData, onUploadProgress) => 
    api.post('/admin/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress
    }),
  update: (id, data) => api.put(`/admin/media/${id}`, data),
  delete: (id) => api.delete(`/admin/media/${id}`),
  bulkDelete: (ids) => api.post('/admin/media/bulk-delete', { ids }),
  getStats: () => api.get('/admin/media/stats'),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/admin/categories'),
  getById: (id) => api.get(`/admin/categories/${id}`),
  create: (data) => api.post('/admin/categories', data),
  update: (id, data) => api.put(`/admin/categories/${id}`, data),
  delete: (id) => api.delete(`/admin/categories/${id}`),
};

// Tags API
export const tagsAPI = {
  getAll: () => api.get('/admin/tags'),
  getById: (id) => api.get(`/admin/tags/${id}`),
  create: (data) => api.post('/admin/tags', data),
  update: (id, data) => api.put(`/admin/tags/${id}`, data),
  delete: (id) => api.delete(`/admin/tags/${id}`),
};

// Newsletter API
export const newsletterAPI = {
  // Subscribers
  getAllSubscribers: (params) => api.get('/admin/subscribers', { params }),
  getSubscriberStats: () => api.get('/admin/subscribers/stats'),
  deleteSubscriber: (id) => api.delete(`/admin/subscribers/${id}`),
  
  // Newsletters
  getAll: (params) => api.get('/admin/newsletters', { params }),
  getById: (id) => api.get(`/admin/newsletters/${id}`),
  create: (data) => api.post('/admin/newsletters', data),
  update: (id, data) => api.put(`/admin/newsletters/${id}`, data),
  delete: (id) => api.delete(`/admin/newsletters/${id}`),
  send: (id) => api.post(`/admin/newsletters/${id}/send`),
};

export default api;
