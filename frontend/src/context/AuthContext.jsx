import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api.js';
import { getAnonId, clearAnonId } from '../utils/anon.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('edupi_token'));
  const [loading, setLoading] = useState(true);
  const [migrationNotice, setMigrationNotice] = useState(null);

  // Verify auth on mount
  useEffect(() => {
    async function checkAuth() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest('/api/auth/me');
        setUser(data.user);
      } catch (err) {
        console.warn('Session expired or invalid:', err.message);
        localStorage.removeItem('edupi_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, [token]);

  const login = async (email, password) => {
    const currentAnonId = getAnonId();
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        anonId: currentAnonId,
      }),
    });

    localStorage.setItem('edupi_token', data.token);
    setToken(data.token);
    setUser(data.user);
    clearAnonId();

    if (data.mergedActivitiesCount > 0) {
      setMigrationNotice({
        type: 'success',
        message: `Welcome back! Merged ${data.mergedActivitiesCount} item${
          data.mergedActivitiesCount > 1 ? 's' : ''
        } from your guest study session into your account.`,
      });
    }

    return data;
  };

  const signup = async ({ name, email, password, role, collegeId }) => {
    const currentAnonId = getAnonId();
    const data = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        role,
        collegeId,
        anonId: currentAnonId,
      }),
    });

    localStorage.setItem('edupi_token', data.token);
    setToken(data.token);
    setUser(data.user);
    clearAnonId();

    if (data.mergedActivitiesCount > 0) {
      setMigrationNotice({
        type: 'success',
        message: `Account created! Successfully linked ${data.mergedActivitiesCount} guest study session item${
          data.mergedActivitiesCount > 1 ? 's' : ''
        } to your profile.`,
      });
    }

    return data;
  };

  const logout = () => {
    localStorage.removeItem('edupi_token');
    setToken(null);
    setUser(null);
    setMigrationNotice(null);
  };

  const clearNotification = () => setMigrationNotice(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        isAuthenticated: !!user,
        isInstructorOrAdmin: user?.role === 'instructor' || user?.role === 'admin',
        migrationNotice,
        clearNotification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
