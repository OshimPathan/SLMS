import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('sl_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sl_token');
      localStorage.removeItem('sl_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth ──
export const authAPI = {
  login:          (data) => api.post('/auth/login', data),
  register:       (data) => api.post('/auth/register', data),
  me:             ()     => api.get('/auth/me'),
  updateProfile:  (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ── Admin ──
export const adminAPI = {
  dashboard:       ()        => api.get('/admin/dashboard'),
  // Books
  getBooks:        (params)  => api.get('/admin/books', { params }),
  getBook:         (id)      => api.get(`/admin/books/${id}`),
  createBook:      (data)    => api.post('/admin/books', data),
  updateBook:      (id, data)=> api.put(`/admin/books/${id}`, data),
  deleteBook:      (id)      => api.delete(`/admin/books/${id}`),
  // Categories
  getCategories:   ()        => api.get('/admin/categories'),
  createCategory:  (data)    => api.post('/admin/categories', data),
  updateCategory:  (id, data)=> api.put(`/admin/categories/${id}`, data),
  deleteCategory:  (id)      => api.delete(`/admin/categories/${id}`),
  // Users
  getUsers:        (params)  => api.get('/admin/users', { params }),
  createUser:      (data)    => api.post('/admin/users', data),
  updateUser:      (id, data)=> api.put(`/admin/users/${id}`, data),
  deleteUser:      (id)      => api.delete(`/admin/users/${id}`),
  // Issues
  getAllIssues:     (params)  => api.get('/admin/issues', { params }),
  // Fines
  getAllFines:      (params)  => api.get('/admin/fines', { params }),
  waiveFine:       (id, data)=> api.put(`/admin/fines/${id}/waive`, data),
  // Settings
  getSettings:     ()        => api.get('/admin/settings'),
  updateSettings:  (data)    => api.put('/admin/settings', data),
  // Reports
  getReports:      (params)  => api.get('/admin/reports', { params }),
  // Notifications
  getNotifications: (params) => api.get('/admin/notifications', { params }),
  sendNotification: (data)   => api.post('/admin/notifications', data),
  // Logs
  getActivityLogs: (params)  => api.get('/admin/activity-logs', { params }),
  // Suggestions
  getSuggestions:   (params)  => api.get('/admin/suggestions', { params }),
  updateSuggestionStatus: (id, data) => api.put(`/admin/suggestions/${id}/status`, data),
  fulfillSuggestion: (id, data) => api.post(`/admin/suggestions/${id}/fulfill`, data),
};

// ── Staff ──
export const staffAPI = {
  issueBook:       (data)    => api.post('/staff/issue', data),
  returnBook:      (data)    => api.post('/staff/return', data),
  renewBook:       (data)    => api.post('/staff/renew', data),
  getActiveIssues: (params)  => api.get('/staff/issues', { params }),
  collectFine:     (data)    => api.post('/staff/collect-fine', data),
  getStudentHistory:(id)     => api.get(`/staff/student/${id}/history`),
  searchUsers:     (q)       => api.get('/staff/search-users', { params: { q } }),
  markOverdue:     ()        => api.post('/staff/mark-overdue'),
};

// ── Student / shared ──
export const studentAPI = {
  dashboard:           ()      => api.get('/student/dashboard'),
  getHistory:          (params)=> api.get('/student/history', { params }),
  getFines:            ()      => api.get('/student/fines'),
  getNotifications:    ()      => api.get('/student/notifications'),
  markRead:            (id)    => api.put(`/student/notifications/${id}/read`, {}),
  markAllRead:         ()      => api.put('/student/notifications/all/read', {}),
  reserveBook:         (data)  => api.post('/student/reserve', data),
  cancelReservation:   (id)    => api.delete(`/student/reserve/${id}`),
  // Suggestions
  createSuggestion:    (data)  => api.post('/student/suggestions', data),
  getMySuggestions:    (params)=> api.get('/student/suggestions', { params }),
  getAllSuggestions:   (params)=> api.get('/student/suggestions/all', { params }),
  upvoteSuggestion:   (id)    => api.put(`/student/suggestions/${id}/upvote`, {}),
};

// ── Public books ──
export const booksAPI = {
  search:       (params) => api.get('/books', { params }),
  get:          (id)     => api.get(`/books/${id}`),
  availability: (id)    => api.get(`/books/${id}/availability`),
  categories:   ()      => api.get('/books/categories/list'),
};

export default api;
