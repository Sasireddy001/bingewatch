'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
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
    // Temporary: Use hardcoded credentials directly due to network issues
    // TODO: Re-enable API-based authentication once network is stable
    const ADMIN_EMAIL = 'sasidharmopuru@gmail.com';
    const ADMIN_PASSWORD = 'Sasi@1223';
    
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = 'admin-token-' + Date.now();
      if (typeof window !== 'undefined') {
        localStorage.setItem('adminSessionToken', token);
      }
      setSessionToken(token);
      setIsAdmin(true);
      return true;
    }
    
    return false;
  };

  const logout = async () => {
    const sessionToken = typeof window !== 'undefined' ? localStorage.getItem('adminSessionToken') : null;
    if (sessionToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionToken}`,
          },
        });
      } catch (error) {

      }
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminSessionToken');
    }
    setSessionToken(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ isAdmin, isLoading, login, logout, sessionToken }}>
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
