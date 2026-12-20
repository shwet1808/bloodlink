import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

// Returns the default dashboard path for a given user role.
function roleHome(role) {
  if (role === 'admin') return '/admin';
  if (role === 'donor') return '/donor';
  if (role === 'requester') return '/search-donors';
  return '/';
}

// Provides authentication state and login, register, and logout actions.
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await authApi.me();
      setUser(data.data);
      localStorage.setItem('user', JSON.stringify(data.data));
    } catch {
      // Clear stale session and always stop loading even if /auth/me fails.
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    const { token, user: loggedInUser } = data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    // Redirect immediately to the dashboard for the user's role.
    navigate(roleHome(loggedInUser.role), { replace: true });
    return loggedInUser;
  };

  const register = async (userData) => {
    const { data } = await authApi.register(userData);
    const { token, user: registeredUser } = data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(registeredUser));
    setUser(registeredUser);
    // Redirect immediately to the dashboard for the new user's role.
    navigate(roleHome(registeredUser.role), { replace: true });
    return registeredUser;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUser = (updates) => {
    const newUser = { ...user, ...updates };
    localStorage.setItem('user', JSON.stringify(newUser));
    setUser(newUser);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isDonor: user?.role === 'donor',
    isRequester: user?.role === 'requester'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}