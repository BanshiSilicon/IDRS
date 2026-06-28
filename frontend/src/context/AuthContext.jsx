import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

const ROLE_PERMISSIONS = {
  admin: ['read', 'write', 'delete', 'manage_users', 'manage_all'],
  hr: ['read', 'write', 'delete', 'manage_employees', 'manage_training', 'manage_performance'],
  department_head: ['read', 'write', 'manage_dept'],
  regular_user: ['read'],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (username, password) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    const res = await api.post('/auth/login', formData);
    localStorage.setItem('token', res.data.access_token);
    const userRes = await api.get('/auth/me');
    setUser(userRes.data);
    localStorage.setItem('user', JSON.stringify(userRes.data));
    return userRes.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const hasPermission = (...perms) => {
    if (!user) return false;
    const userPerms = ROLE_PERMISSIONS[user.role] || [];
    return perms.some((p) => userPerms.includes(p));
  };

  const canWrite = () => hasPermission('write', 'manage_employees', 'manage_dept', 'manage_all');
  const canDelete = () => hasPermission('delete', 'manage_employees', 'manage_all');

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission, canWrite, canDelete }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
