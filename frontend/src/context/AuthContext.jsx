import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Restore user session on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await authService.getMe();
          if (res && res.success) {
            setUser(res.data);
          } else {
            // Token was invalid or expired
            handleLogout();
          }
        } catch (error) {
          console.error('Failed to load user:', error.message);
          handleLogout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const handleLogin = async (email, password) => {
    try {
      setLoading(true);
      const res = await authService.login(email, password);
      if (res && res.success) {
        const receivedToken = res.data.token;
        localStorage.setItem('token', receivedToken);
        setToken(receivedToken);
        setUser(res.data);
        return { success: true };
      } else {
        return { success: false, message: res.message || 'Login failed' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'An error occurred';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (name, email, password) => {
    try {
      setLoading(true);
      const res = await authService.register(name, email, password);
      if (res && res.success) {
        const receivedToken = res.data.token;
        localStorage.setItem('token', receivedToken);
        setToken(receivedToken);
        setUser(res.data);
        return { success: true };
      } else {
        return { success: false, message: res.message || 'Registration failed' };
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'An error occurred';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login: handleLogin,
        register: handleRegister,
        logout: handleLogout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
