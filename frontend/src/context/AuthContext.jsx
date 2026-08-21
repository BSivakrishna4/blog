import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bs_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('bs_token') || null);

  const api = axios.create({ baseURL: '/api' });

  // Attach token to every request
  api.interceptors.request.use((config) => {
    const t = localStorage.getItem('bs_token');
    if (t) config.headers.Authorization = `Bearer ${t}`;
    return config;
  });

  const login = (userData, jwt) => {
    setUser(userData);
    setToken(jwt);
    localStorage.setItem('bs_user', JSON.stringify(userData));
    localStorage.setItem('bs_token', jwt);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('bs_user');
    localStorage.removeItem('bs_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, api, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
