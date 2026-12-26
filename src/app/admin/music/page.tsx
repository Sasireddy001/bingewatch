'use client';

import MusicManager from '@/components/admin/MusicManager';

export default function MusicManagement() {
  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{
        fontSize: 'clamp(24px, 4vw, 32px)',
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: '8px',
      }}>
        Music Management
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Manage your music library
      </p>
      <MusicManager />
    </div>
  );
}
