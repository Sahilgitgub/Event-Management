import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

// Set up axios instance
const api = axios.create({
  baseURL: API_BASE,
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth API
export const login = (email, password) => api.post('/login', { email, password });
export const signup = (email, password, name, role) => api.post('/signup', { email, password, name, role });

// Events API
export const fetchEvents = (filters = {}) => api.get('/events', { params: filters });
export const fetchEvent = (id) => api.get(`/events/${id}`);
export const createEvent = (eventData) => api.post('/events', eventData);
export const updateEvent = (id, eventData) => api.put(`/events/${id}`, eventData);
export const deleteEvent = (id) => api.delete(`/events/${id}`);

// Dashboard API
export const fetchTeacherDashboard = () => api.get('/dashboard/teacher');
export const fetchStudentDashboard = () => api.get('/dashboard/student');

export default api;