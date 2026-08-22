import api from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (formData) =>
    api.put('/auth/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  searchUsers: (search) => api.get(`/auth/search?search=${search}`),
};

export const projectService = {
  getProjects: (params) => api.get('/projects', { params }),
  getProject: (id) => api.get(`/projects/${id}`),
  createProject: (data) => api.post('/projects', data),
  updateProject: (id, data) => api.put(`/projects/${id}`, data),
  deleteProject: (id) => api.delete(`/projects/${id}`),
  archiveProject: (id) => api.put(`/projects/${id}/archive`),
  inviteMember: (id, data) => api.post(`/projects/${id}/invite`, data),
  removeMember: (id, memberId) => api.delete(`/projects/${id}/members/${memberId}`),
};

export const taskService = {
  getTasks: (params) => api.get('/tasks', { params }),
  getTask: (id) => api.get(`/tasks/${id}`),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  getMyTasks: (params) => api.get('/tasks/my-tasks', { params }),
  getUpcomingTasks: () => api.get('/tasks/upcoming'),
};

export const commentService = {
  getComments: (taskId) => api.get(`/comments/${taskId}`),
  createComment: (taskId, data) => api.post(`/comments/${taskId}`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

export const messageService = {
  getContacts: () => api.get('/messages/contacts'),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  sendMessage: (data) => api.post('/messages', data),
};

export const dashboardService = {
  getDashboard: () => api.get('/dashboard'),
};

export const ownerService = {
  getDashboard: () => api.get('/owner/dashboard'),
  getUsers: (params) => api.get('/owner/users', { params }),
  createAdmin: (data) => api.post('/owner/users/create-admin', data),
  updateUser: (id, data) => api.put(`/owner/users/${id}`, data),
  deleteUser: (id) => api.delete(`/owner/users/${id}`),
  resetPassword: (id, data) => api.put(`/owner/users/${id}/reset-password`, data),
  getProjects: () => api.get('/owner/projects'),
  getTasks: (params) => api.get('/owner/tasks', { params }),
  getActivityLogs: (params) => api.get('/owner/activity-logs', { params }),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getMembers: (params) => api.get('/admin/members', { params }),
  getProjects: () => api.get('/admin/projects'),
  getTasks: (params) => api.get('/admin/tasks', { params }),
  updateTask: (id, data) => api.put(`/admin/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/admin/tasks/${id}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
};
