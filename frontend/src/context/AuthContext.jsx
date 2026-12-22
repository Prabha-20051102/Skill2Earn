import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [skillProfile, setSkillProfile] = useState(null);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    const token = localStorage.getItem('s2e_token') || sessionStorage.getItem('s2e_token');
    if (!token) {
      setUser(null);
      setSkillProfile(null);
      setVerification(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setSkillProfile(data.skillProfile || null);
      setVerification(data.verification || null);
    } catch {
      localStorage.removeItem('s2e_token');
      sessionStorage.removeItem('s2e_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    if (!data?.token || !data?.user) {
      throw new Error('Unexpected server response. Please verify backend API URL.');
    }
    if (credentials.rememberMe) {
      localStorage.setItem('s2e_token', data.token);
      sessionStorage.removeItem('s2e_token');
    } else {
      sessionStorage.setItem('s2e_token', data.token);
      localStorage.removeItem('s2e_token');
    }
    await fetchMe();
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    if (!data?.token || !data?.user) {
      throw new Error('Unexpected server response. Please verify backend API URL.');
    }
    localStorage.setItem('s2e_token', data.token);
    await fetchMe();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('s2e_token');
    sessionStorage.removeItem('s2e_token');
    setUser(null);
    setSkillProfile(null);
    setVerification(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        skillProfile,
        verification,
        loading,
        login,
        register,
        logout,
        refreshUser: fetchMe,
        isAdmin: user?.role === 'admin',
        isTaskProvider: user?.accountType === 'task_provider' || user?.accountType === 'both',
        isSkillProvider: user?.accountType === 'skill_provider' || user?.accountType === 'both',
        isVerifiedProvider: user?.verificationStatus === 'Verified',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
