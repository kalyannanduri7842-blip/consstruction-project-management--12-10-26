import axios from 'axios';
import { logout, setSession, store } from '../store';

export const api = axios.create({
  baseURL: '/api/v1',
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken || localStorage.getItem('buildcore_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      const refreshToken = store.getState().auth.refreshToken || localStorage.getItem('buildcore_refresh');
      const user = store.getState().auth.user;
      if (refreshToken && user) {
        try {
          const r = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const nextToken = r.data.data.accessToken;
          store.dispatch(setSession({ user, accessToken: nextToken, refreshToken }));
          original.headers.Authorization = `Bearer ${nextToken}`;
          return api(original);
        } catch {
          store.dispatch(logout());
        }
      }
    }
    return Promise.reject(error);
  }
);
