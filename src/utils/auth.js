// src/utils/auth.js

export const getUserRole = () => {
  return localStorage.getItem('userRole') || '';
};

export const getUsername = () => {
  return localStorage.getItem('username') || '';
};

export const isAuthenticated = () => {
  return localStorage.getItem('isAuthenticated') === 'true';
};

export const isAdmin = () => {
  return getUserRole() === 'ADMIN';
};

export const isUser = () => {
  return getUserRole() === 'USER';
};

export const logout = () => {
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('userRole');
  localStorage.removeItem('username');
};