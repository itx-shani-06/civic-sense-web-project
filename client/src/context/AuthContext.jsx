import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cs_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('cs_token');
    if (token && !user) {
      authApi
        .me()
        .then((u) => {
          setUser(u);
          localStorage.setItem('cs_user', JSON.stringify(u));
        })
        .catch(() => {
          localStorage.removeItem('cs_token');
          localStorage.removeItem('cs_user');
        });
    }
  }, []); // eslint-disable-line

  const persist = (data) => {
    localStorage.setItem('cs_token', data.token);
    const u = { _id: data._id, name: data.name, email: data.email, role: data.role };
    localStorage.setItem('cs_user', JSON.stringify(u));
    setUser(u);
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      persist(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const data = await authApi.register({ name, email, password });
      persist(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('cs_token');
    localStorage.removeItem('cs_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
