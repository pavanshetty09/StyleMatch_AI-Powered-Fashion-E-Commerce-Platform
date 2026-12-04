import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('stylematch_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('stylematch_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          if (res.data?.success) {
            setUser(res.data.data);
            localStorage.setItem('stylematch_user', JSON.stringify(res.data.data));
          }
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.data?.success) {
      const authData = res.data.data;
      setToken(authData.token);
      localStorage.setItem('stylematch_token', authData.token);
      if (authData.refreshToken) {
        localStorage.setItem('stylematch_refresh_token', authData.refreshToken);
      }
      const userInfo = {
        id: authData.id,
        email: authData.email,
        fullName: authData.fullName,
        roles: authData.roles
      };
      setUser(userInfo);
      localStorage.setItem('stylematch_user', JSON.stringify(userInfo));
      return userInfo;
    }
    throw new Error(res.data?.message || 'Login failed');
  };

  const register = async (registerData) => {
    const res = await api.post('/auth/register', registerData);
    if (res.data?.success) {
      const authData = res.data.data;
      setToken(authData.token);
      localStorage.setItem('stylematch_token', authData.token);
      const userInfo = {
        id: authData.id,
        email: authData.email,
        fullName: authData.fullName,
        roles: authData.roles
      };
      setUser(userInfo);
      localStorage.setItem('stylematch_user', JSON.stringify(userInfo));
      return userInfo;
    }
    throw new Error(res.data?.message || 'Registration failed');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('stylematch_token');
    localStorage.removeItem('stylematch_refresh_token');
    localStorage.removeItem('stylematch_user');
  };

  const userRoles = user?.roles?.map(r => typeof r === 'string' ? r : r.name) || [];
  const isAdmin = userRoles.includes('ROLE_ADMIN');
  const isSeller = userRoles.includes('ROLE_SELLER');
  const isCustomer = userRoles.includes('ROLE_CUSTOMER') || (!isAdmin && !isSeller);

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isAuthenticated: !!user,
      isAdmin,
      isSeller,
      isCustomer,
      login,
      register,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
