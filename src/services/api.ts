import axios from 'axios';

export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || 'https://dev-api.qobo1live.in';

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
      if (window.location.pathname !== '/login' && window.location.pathname !== '/hiring') {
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
