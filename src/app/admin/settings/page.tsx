'use client';

import { Settings, Database, Shield, Palette } from 'lucide-react';

export default function AdminSettings() {
  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{
        fontSize: 'clamp(24px, 4vw, 32px)',
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <Settings style={{ width: '32px', height: '32px', color: '#64748b' }} />
        Settings
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '32px' }}>
        Configure your admin panel
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Catalog Settings */}
        <div style={{
          backgroundColor: '#171717',
          border: '1px solid #262626',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Database style={{ width: '24px', height: '24px', color: '#10b981' }} />
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
              Catalog Settings
            </h2>
          </div>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '16px' }}>
            Configure how your catalog is managed and synced.
          </div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>
            Catalog persistence is managed through Vercel Blob. Configure your environment variables to enable cross-device sync.
          </div>
        </div>

        {/* Security Settings */}
        <div style={{
          backgroundColor: '#171717',
          border: '1px solid #262626',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Shield style={{ width: '24px', height: '24px', color: '#3b82f6' }} />
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
              Security Settings
            </h2>
          </div>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '16px' }}>
            Manage authentication and access control.
          </div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>
            Admin authentication is protected with session tokens. Sessions expire after 1 hour for security.
          </div>
        </div>

        {/* Appearance Settings */}
        <div style={{
          backgroundColor: '#171717',
          border: '1px solid #262626',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Palette style={{ width: '24px', height: '24px', color: '#8b5cf6' }} />
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
              Appearance Settings
            </h2>
          </div>
          <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '16px' }}>
            Customize the admin panel appearance.
          </div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>
            The admin panel uses a dark theme with emerald accents. Theme customization will be available in a future update.
          </div>
        </div>
      </div>
    </div>
  );
}
