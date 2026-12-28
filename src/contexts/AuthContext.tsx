'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  logoutAllDevices: () => Promise<void>;
  sessionToken: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);



export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Check if user is already logged in
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('adminSessionToken');
      if (storedToken) {
        setSessionToken(storedToken);
        setIsAdmin(true);
      }
    }
    setIsLoading(false);
  }, [isMounted]);

  const login = async (email: string, password?: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('adminSessionToken', data.token);
        }
        setSessionToken(data.token);
        setIsAdmin(true);
        return true;
      }

      return false;
    } catch (error) {
      console.error('[AuthContext] Login error:', error);
      return false;
    }
  };

  const logout = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminSessionToken') : null;
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
      } catch (error) {
        console.error('[AuthContext] Logout error:', error);
      }
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminSessionToken');
    }
    setSessionToken(null);
    setIsAdmin(false);
  };

  const logoutAllDevices = async () => {
    try {
      await fetch('/api/admin/cleanup-sessions', {
        method: 'POST',
      });
    } catch (error) {
      console.error('[AuthContext] Logout all devices error:', error);
    }
    // Also logout from current device
    await logout();
  };

  return (
    <AuthContext.Provider value={{ isAdmin, isLoading, login, logout, logoutAllDevices, sessionToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
