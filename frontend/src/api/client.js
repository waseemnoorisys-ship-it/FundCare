import axios from 'axios';

export const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: Inject Bearer Access Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carefund_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor: Handle 401 & Token Refresh (AUTH-05)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('carefund_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post('/api/v1/auth/refresh', { refreshToken });
          const newAccessToken = res.data.data.tokens.accessToken;
          const newRefreshToken = res.data.data.tokens.refreshToken;
          localStorage.setItem('carefund_access_token', newAccessToken);
          localStorage.setItem('carefund_refresh_token', newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('carefund_access_token');
          localStorage.removeItem('carefund_refresh_token');
          window.location.href = '/patient/login';
        }
      }
    }
    return Promise.reject(error);
  }
);
