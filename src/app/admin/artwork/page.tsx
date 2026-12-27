'use client';

import { Image } from 'lucide-react';

export default function ArtworkManagement() {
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
        <Image style={{ width: '32px', height: '32px', color: '#8b5cf6' }} />
        Artwork Management
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Manage artwork for your items
      </p>
      <div style={{
        backgroundColor: '#171717',
        border: '1px solid #262626',
        borderRadius: '12px',
        padding: '40px',
        textAlign: 'center',
        color: '#9ca3af',
      }}>
        Artwork management is integrated into the item edit page. Navigate to the Media Library, edit an item, and you can modify the poster and banner URLs there.
      </div>
    </div>
  );
}
