import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthSessionUser, PrimaryRole, Permission } from '../types/auth';

interface AuthContextType {
  user: AuthSessionUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  sessionExpiredMsg: string | null;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  impersonateUser: (targetUserId: string) => Promise<{ success: boolean; message?: string }>;
  stopImpersonating: () => Promise<void>;
  clearError: () => void;
  hasRole: (...roles: PrimaryRole[]) => boolean;
  hasPermission: (permission: Permission) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthSessionUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('sarwms_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState<string | null>(null);

  const clearError = () => setError(null);

  const fetchCurrentUser = useCallback(async (authToken?: string) => {
    const activeToken = authToken || token || localStorage.getItem('sarwms_token');
    if (!activeToken) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${activeToken}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          setSessionExpiredMsg(null);
        } else {
          setUser(null);
          setToken(null);
          localStorage.removeItem('sarwms_token');
        }
      } else {
        if (res.status === 401) {
          setSessionExpiredMsg('Your session has expired. Please sign in again.');
        }
        setUser(null);
        setToken(null);
        localStorage.removeItem('sarwms_token');
      }
    } catch (err) {
      console.error('Auth check error:', err);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const login = async (username: string, password: string, rememberMe: boolean = false) => {
    setIsLoading(true);
    setError(null);
    setSessionExpiredMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, rememberMe })
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setUser(data.user);
        setToken(data.token);
        if (data.token) {
          localStorage.setItem('sarwms_token', data.token);
        }
        setIsLoading(false);
        return { success: true };
      } else {
        const msg = data.message || 'Login failed. Please check your credentials.';
        setError(msg);
        setIsLoading(false);
        return { success: false, message: msg };
      }
    } catch (err) {
      const msg = 'Unable to connect to the authentication server.';
      setError(msg);
      setIsLoading(false);
      return { success: false, message: msg };
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('sarwms_token');
      setIsLoading(false);
    }
  };

  const impersonateUser = async (targetUserId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/impersonate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ targetUserId })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('sarwms_token', data.token);
        setIsLoading(false);
        return { success: true };
      } else {
        setIsLoading(false);
        return { success: false, message: data.message || 'Impersonation failed.' };
      }
    } catch (err) {
      setIsLoading(false);
      return { success: false, message: 'Server communication failed.' };
    }
  };

  const stopImpersonating = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/stop-impersonate', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('sarwms_token', data.token);
      }
    } catch (err) {
      console.error('Stop impersonation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const hasRole = (...roles: PrimaryRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasPermission = (permission: Permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  };

  const refreshUser = async () => {
    await fetchCurrentUser();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        isLoading,
        error,
        sessionExpiredMsg,
        login,
        logout,
        impersonateUser,
        stopImpersonating,
        clearError,
        hasRole,
        hasPermission,
        refreshUser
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
