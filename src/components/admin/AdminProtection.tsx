'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { X, Loader2, Eye, EyeOff } from 'lucide-react';

export default function AdminProtection({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading, login } = useAuth();
  const router = useRouter();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      setShowLoginModal(true);
    }
  }, [isAdmin, isLoading]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = await login(email, password);
    if (success) {
      setShowLoginModal(false);
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <Loader2 style={{ width: '48px', height: '48px', color: '#a855f7', animation: 'spin 1s linear infinite' }} />
          <div style={{ color: '#fafafa', fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', padding: '16px' }}>
        <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: 'clamp(24px, 5vw, 32px)', maxWidth: '400px', width: '100%', margin: '0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'clamp(20px, 4vw, 24px)' }}>
            <h2 style={{ fontSize: 'clamp(20px, 4vw, 24px)', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>Admin Login</h2>
            <button
              onClick={() => router.push('/')}
              style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer', color: '#a3a3a3', padding: '4px' }}
            >
              <X style={{ width: '24px', height: '24px' }} />
            </button>
          </div>
          
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 'clamp(12px, 3vw, 16px)' }}>
              <label style={{ display: 'block', fontSize: 'clamp(13px, 2.5vw, 14px)', fontWeight: '500', color: '#d1d5db', marginBottom: 'clamp(6px, 2vw, 8px)', fontFamily: 'Inter, sans-serif' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                style={{
                  width: '100%',
                  padding: 'clamp(10px, 2.5vw, 12px)',
                  borderRadius: '8px',
                  backgroundColor: '#262626',
                  border: '1px solid #404040',
                  color: '#fafafa',
                  fontSize: 'clamp(13px, 2.5vw, 14px)',
                  fontFamily: 'Inter, sans-serif',
                  outline: 'none'
                }}
              />
            </div>
            
            <div style={{ marginBottom: 'clamp(12px, 3vw, 16px)' }}>
              <label style={{ display: 'block', fontSize: 'clamp(13px, 2.5vw, 14px)', fontWeight: '500', color: '#d1d5db', marginBottom: 'clamp(6px, 2vw, 8px)', fontFamily: 'Inter, sans-serif' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your admin password"
                  style={{
                    width: '100%',
                    padding: 'clamp(10px, 2.5vw, 12px)',
                    paddingRight: '40px',
                    borderRadius: '8px',
                    backgroundColor: '#262626',
                    border: '1px solid #404040',
                    color: '#fafafa',
                    fontSize: 'clamp(13px, 2.5vw, 14px)',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#a3a3a3',
                    padding: '0',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff style={{ width: '20px', height: '20px' }} /> : <Eye style={{ width: '20px', height: '20px' }} />}
                </button>
              </div>
            </div>
            
            {error && (
              <div style={{ color: '#ef4444', fontSize: 'clamp(13px, 2.5vw, 14px)', marginBottom: 'clamp(12px, 3vw, 16px)', fontFamily: 'Inter, sans-serif' }}>
                {error}
              </div>
            )}
            
            <button
              type="submit"
              style={{
                width: '100%',
                padding: 'clamp(10px, 2.5vw, 12px)',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                color: '#ffffff',
                fontWeight: '600',
                fontSize: 'clamp(13px, 2.5vw, 14px)',
                fontFamily: 'Inter, sans-serif',
                border: 'none',
                cursor: 'pointer',
                transition: 'opacity 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '0.9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              Login
            </button>
          </form>
          
          <p style={{ marginTop: 'clamp(12px, 3vw, 16px)', fontSize: 'clamp(11px, 2vw, 12px)', color: '#737373', fontFamily: 'Inter, sans-serif', textAlign: 'center' }}>
            Use your admin email to access the panel
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
