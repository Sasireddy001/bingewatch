'use client';

import { Clock } from 'lucide-react';

export default function WatchHistoryPage() {
  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{
        fontSize: 'clamp(24px, 4vw, 32px)',
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: '8px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <Clock style={{ width: '32px', height: '32px', color: '#06b6d4' }} />
        Watch History
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Manage your watch history
      </p>
      <div style={{
        backgroundColor: '#1a1a2e',
        border: '1px solid #1e293b',
        borderRadius: '12px',
        padding: '40px',
        textAlign: 'center',
        color: '#9ca3af',
      }}>
        Watch history management is coming soon. For now, you can view and edit watch history in the item edit page.
      </div>
    </div>
  );
}
