import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('tnpsc_token')));

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('tnpsc_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const res = await api.get('/auth/me');
      const profile = res.data?.data || null;
      setUser(profile);
      return profile;
    } catch {
      localStorage.removeItem('tnpsc_token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token, user: loggedInUser } = res.data.data;
    localStorage.setItem('tnpsc_token', token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async ({ name, email, password, targetExam }) => {
    const res = await api.post('/auth/register', {
      name,
      email,
      password,
      targetExam,
    });
    const { token, user: newUser } = res.data.data;
    localStorage.setItem('tnpsc_token', token);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('tnpsc_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
