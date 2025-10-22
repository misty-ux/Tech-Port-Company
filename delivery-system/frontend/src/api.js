// frontend/src/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:5001/api'
});

// automatically attach token if present
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, err => Promise.reject(err));

// TEMPORARY: log 401 responses but don't force logout while debugging
api.interceptors.response.use(
  response => response,
  error => {
    const status = error?.response?.status;
    if (status === 401) {
      // dev-friendly: log detailed info so you can debug without losing the token
      console.warn('API returned 401 — not auto-logging out (temporary). Response data:', error.response?.data);
    }
    return Promise.reject(error);
  }
);

export default api;
