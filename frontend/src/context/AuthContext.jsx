import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('carefund_access_token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data.data);
        })
        .catch(() => {
          localStorage.removeItem('carefund_access_token');
          localStorage.removeItem('carefund_refresh_token');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const loginWithTokens = (tokens, userData) => {
    localStorage.setItem('carefund_access_token', tokens.accessToken);
    localStorage.setItem('carefund_refresh_token', tokens.refreshToken);
    setUser(userData);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('carefund_refresh_token');
    try {
      await api.post('/auth/logout', { refreshToken });
    } catch (err) {
      console.warn('Logout error', err);
    } finally {
      localStorage.removeItem('carefund_access_token');
      localStorage.removeItem('carefund_refresh_token');
      setUser(null);
      window.location.href = '/patient/welcome';
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginWithTokens, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
