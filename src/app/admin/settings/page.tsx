'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { LogOut, ShieldAlert } from 'lucide-react';

export default function SettingsPage() {
  const { logout, logoutAllDevices } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isLoggingOutAll, setIsLoggingOutAll] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState<string | null>(null);

  const handleLogout = async () => {
    if (!confirm('Are you sure you want to log out from this device?')) {
      return;
    }

    setIsLoggingOut(true);
    setLogoutMessage(null);

    try {
      await logout();
      setLogoutMessage('Logged out successfully');
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } catch (error) {
      setLogoutMessage('Failed to log out');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    if (!confirm('This will log you out from ALL devices including this one. Continue?')) {
      return;
    }

    setIsLoggingOutAll(true);
    setLogoutMessage(null);

    try {
      await logoutAllDevices();
      setLogoutMessage('Logged out from all devices successfully');
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } catch (error) {
      setLogoutMessage('Failed to log out from all devices');
    } finally {
      setIsLoggingOutAll(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
        Settings
      </h1>

      <div style={{
        backgroundColor: '#1a1a1a',
        border: '1px solid #333333',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '24px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Session Management
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Manage your admin sessions across devices.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut || isLoggingOutAll}
              style={{
                padding: '12px 24px',
                backgroundColor: isLoggingOut ? '#1e293b' : '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                cursor: isLoggingOut || isLoggingOutAll ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseEnter={(e) => {
                if (!isLoggingOut && !isLoggingOutAll) {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoggingOut && !isLoggingOutAll) {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                }
              }}
            >
              <LogOut size={16} />
              {isLoggingOut ? 'Logging Out...' : 'Log Out This Device'}
            </button>

            <button
              onClick={handleLogoutAllDevices}
              disabled={isLoggingOut || isLoggingOutAll}
              style={{
                padding: '12px 24px',
                backgroundColor: isLoggingOutAll ? '#1e293b' : '#ef4444',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                cursor: isLoggingOut || isLoggingOutAll ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onMouseEnter={(e) => {
                if (!isLoggingOut && !isLoggingOutAll) {
                  e.currentTarget.style.backgroundColor = '#dc2626';
                }
              }}
              onMouseLeave={(e) => {
                if (!isLoggingOut && !isLoggingOutAll) {
                  e.currentTarget.style.backgroundColor = '#ef4444';
                }
              }}
            >
              <ShieldAlert size={16} />
              {isLoggingOutAll ? 'Logging Out...' : 'Log Out All Devices'}
            </button>
          </div>
        </div>

        {logoutMessage && (
          <div style={{
            padding: '16px',
            backgroundColor: logoutMessage.includes('Failed') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: logoutMessage.includes('Failed') ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: logoutMessage.includes('Failed') ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {logoutMessage}
          </div>
        )}

        <div style={{
          marginTop: '16px',
          padding: '12px',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          borderRadius: '8px',
          fontSize: '12px',
          fontFamily: 'Inter, sans-serif',
          color: '#60a5fa',
        }}>
          <strong>Note:</strong> Sessions automatically expire after 30 minutes of inactivity for security.
        </div>
      </div>
    </div>
  );
}
