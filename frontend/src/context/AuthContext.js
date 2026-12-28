import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authApi, setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentUser = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const response = await authApi.me();
        if (isMounted) setUser(response.data);
      } catch {
        if (isMounted) logout();
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCurrentUser();
    return () => {
      isMounted = false;
    };
  }, [token, logout]);

  const persistSession = (accessToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    setToken(accessToken);
    setUser(nextUser);
    return nextUser;
  };

  const login = async (email, password) => {
    const response = await authApi.login({ email, password });
    const { access_token: accessToken, user: nextUser } = response.data;
    return persistSession(accessToken, nextUser);
  };

  const register = async (name, email, password, role) => {
    const response = await authApi.register({ name, email, password, role });
    const { access_token: accessToken, user: nextUser } = response.data;
    return persistSession(accessToken, nextUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
