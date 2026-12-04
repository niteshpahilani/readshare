import { createContext, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('bookbridge_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('bookbridge_token') || '');
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('bookbridge_token')));

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        localStorage.setItem('bookbridge_user', JSON.stringify(data.user));
      } catch {
        localStorage.removeItem('bookbridge_token');
        localStorage.removeItem('bookbridge_user');
        setToken('');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [token]);

  const saveSession = (authData) => {
    localStorage.setItem('bookbridge_token', authData.token);
    localStorage.setItem('bookbridge_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    saveSession(data);
    return data.user;
  };

  const register = async (formData) => {
    const data = await registerUser(formData);
    saveSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('bookbridge_token');
    localStorage.removeItem('bookbridge_user');
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
