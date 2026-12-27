'use client';

import { useParams } from 'next/navigation';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';

export default function MovieDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { items, updateItem, toggleFavorite } = useMediaStoreV2();
  const { isAdmin } = useAuth();
  
  const item = items?.find((i) => i?.id === id);

  if (!id) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>Invalid ID</div>
    );
  }

  if (!item) {
    return (
      <div style={{ padding: '24px', color: '#9ca3af' }}>Movie not found</div>
    );
  }

  const handleToggleFavorite = async () => {
    try {
      await toggleFavorite(id);
    } catch (error) {
      alert('Failed to toggle favorite');
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!isAdmin) return;
    try {
      await updateItem(id, { status: status as any });
    } catch (error) {
      alert('Failed to update status');
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {item.poster && (
          <img
            src={item.poster}
            alt={item.title}
            style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '12px', marginBottom: '24px' }}
          />
        )}
        
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
          {item.title}
        </h1>
        
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', fontSize: '14px', color: '#9ca3af' }}>
          <span>{item.releaseYear}</span>
          <span>•</span>
          <span>{item.type}</span>
          {item.status && <span>• {item.status}</span>}
        </div>

        {item.description && (
          <p style={{ color: '#d1d5db', lineHeight: '1.6', marginBottom: '24px' }}>
            {item.description}
          </p>
        )}

        {item.genres && item.genres.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>GENRES</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {item.genres.map(genre => (
                <span key={genre} style={{ backgroundColor: '#262626', padding: '6px 12px', borderRadius: '20px', fontSize: '14px', color: '#ffffff' }}>
                  {genre}
                </span>
              ))}
            </div>
          </div>
        )}

        {item.personalRating && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>RATING</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>
              {item.personalRating}/10
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={handleToggleFavorite}
            style={{
              backgroundColor: item.isFavorite ? '#ec4899' : '#262626',
              color: '#ffffff',
              border: '1px solid #333333',
              padding: '12px 24px',
              borderRadius: '8px',
              cursor: 'pointer',
            }}
          >
            {item.isFavorite ? '♥ Favorited' : '♡ Add to Favorites'}
          </button>

          {isAdmin && (
            <select
              value={item.status}
              onChange={(e) => handleUpdateStatus(e.target.value)}
              style={{
                padding: '12px',
                backgroundColor: '#262626',
                border: '1px solid #333333',
                color: '#ffffff',
                borderRadius: '8px',
                cursor: 'pointer',
              }}
            >
              <option value="planned">Planned</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
              <option value="dropped">Dropped</option>
            </select>
          )}
        </div>

        {item.whyItMattered && (
          <div style={{ marginTop: '32px', padding: '24px', backgroundColor: '#171717', borderRadius: '12px' }}>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>WHY IT MATTERED</div>
            <p style={{ color: '#d1d5db', lineHeight: '1.6' }}>
              {item.whyItMattered}
            </p>
          </div>
        )}

        {item.personalReview && (
          <div style={{ marginTop: '32px', padding: '24px', backgroundColor: '#171717', borderRadius: '12px' }}>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>REVIEW</div>
            <p style={{ color: '#d1d5db', lineHeight: '1.6' }}>
              {item.personalReview}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
