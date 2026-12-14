import axios from 'axios';

const resolveBackendUrl = () => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    }
    if (host.startsWith('qa-') && host.endsWith('qobo1live.in')) {
      return 'https://qa-api.qobo1live.in';
    }
    if (host.endsWith('qobo1live.in')) {
      return 'https://api.qobo1live.in';
    }
  }
  return import.meta.env.VITE_BACKEND_URL || 'https://api.qobo1live.in';
};

export const BACKEND_URL = resolveBackendUrl();

export const api = axios.create({
  baseURL: `${BACKEND_URL}/api/bdm-portal`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bdm_portal_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('bdm_portal_token');
      localStorage.removeItem('bdm_portal_user');
      const publicPaths = ['/login', '/hiring', '/bady-apply', '/apply-super-admin', '/super-admin-apply'];
      if (!publicPaths.includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const resolveMediaUrl = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${BACKEND_URL}${url.startsWith('/') ? '' : '/'}${url}`;
};
