import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API functions
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
};

export const userAPI = {
  getProfile: (userId) => api.get(`/users/profile/${userId}`),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadProfilePhoto: (formData) => api.post('/users/profile-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  searchUsers: (params) => api.get('/users/search', { params }),
  getSuggestions: () => api.get('/users/suggestions'),
  followUser: (userId) => api.post(`/users/follow/${userId}`),
  unfollowUser: (userId) => api.post(`/users/unfollow/${userId}`),
  getFollowers: (userId) => api.get(`/users/followers/${userId}`),
  getFollowing: (userId) => api.get(`/users/following/${userId}`),
};

export const postAPI = {
  createPost: (formData) => api.post('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getFeed: (params) => api.get('/posts/feed', { params }),
  getUserPosts: (userId) => api.get(`/posts/user/${userId}`),
  getPost: (postId) => api.get(`/posts/${postId}`),
  likePost: (postId) => api.post(`/posts/${postId}/like`),
  addComment: (postId, content) => api.post(`/posts/${postId}/comment`, { content }),
  sharePost: (postId) => api.post(`/posts/${postId}/share`),
  savePost: (postId) => api.post(`/posts/${postId}/save`),
  getSavedPosts: () => api.get('/posts/saved/all'),
  deletePost: (postId) => api.delete(`/posts/${postId}`),
};

export const groupAPI = {
  getAllGroups: (params) => api.get('/groups', { params }),
  getGroup: (groupId) => api.get(`/groups/${groupId}`),
  createGroup: (data) => api.post('/groups', data),
  joinGroup: (groupId) => api.post(`/groups/${groupId}/join`),
  leaveGroup: (groupId) => api.post(`/groups/${groupId}/leave`),
  getMembers: (groupId) => api.get(`/groups/${groupId}/members`),
};

export const messageAPI = {
  sendMessage: (data) => api.post('/messages', data),
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (userId) => api.get(`/messages/${userId}`),
  markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
};

export const examAPI = {
  getAllExams: () => api.get('/exams'),
  getExam: (examId) => api.get(`/exams/${examId}`),
};

export const opportunityAPI = {
  getAllOpportunities: (params) => api.get('/opportunities', { params }),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllUsers: () => api.get('/admin/users'),
  verifyUser: (userId) => api.put(`/admin/users/${userId}/verify`),
  blockUser: (userId, isBlocked) => api.put(`/admin/users/${userId}/block`, { isBlocked }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getAllPosts: () => api.get('/admin/posts'),
  deletePost: (postId) => api.delete(`/admin/posts/${postId}`),
};

export default api;