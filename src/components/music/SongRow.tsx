'use client';

import { motion } from 'framer-motion';
import { Play, ExternalLink, Heart } from 'lucide-react';
import { useState } from 'react';

interface SongRowProps {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  albumName?: string;
  artwork: string;
  duration?: number;
  trackNumber?: number;
  externalLinks?: Array<{ provider: string; url: string; label?: string }>;
  isFavorite?: boolean;
  onFavoriteToggle?: () => void;
}

export default function SongRow({
  id,
  slug,
  title,
  artistName,
  albumName,
  artwork,
  duration,
  trackNumber,
  externalLinks,
  isFavorite = false,
  onFavoriteToggle,
}: SongRowProps) {
  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '12px 16px',
        borderRadius: '12px',
        backgroundColor: '#171717',
        border: '1px solid #262626',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#a855f7';
        e.currentTarget.style.backgroundColor = '#1f1f1f';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#262626';
        e.currentTarget.style.backgroundColor = '#171717';
      }}
    >
      {/* Track Number */}
      {trackNumber && (
        <span
          style={{
            fontSize: '14px',
            color: '#737373',
            fontFamily: 'Inter, sans-serif',
            minWidth: '24px',
            textAlign: 'center',
          }}
        >
          {trackNumber}
        </span>
      )}

      {/* Artwork */}
      <div style={{ width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#0a0a0a', flexShrink: 0 }}>
        {artwork ? (
          <img
            src={artwork}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Play style={{ width: '20px', height: '20px', color: '#525252' }} />
          </div>
        )}
      </div>

      {/* Song Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4
          style={{
            fontSize: 'clamp(14px, 2vw, 16px)',
            fontWeight: '500',
            color: '#fafafa',
            marginBottom: '2px',
            fontFamily: 'Inter, sans-serif',
            lineHeight: '1.3',
          }}
        >
          {title}
        </h4>
        <p
          style={{
            fontSize: 'clamp(12px, 1.5vw, 13px)',
            color: '#9ca3af',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {artistName}
          {albumName && ` • ${albumName}`}
        </p>
      </div>

      {/* Duration */}
      {duration && (
        <span
          style={{
            fontSize: '14px',
            color: '#737373',
            fontFamily: 'Inter, sans-serif',
            minWidth: '40px',
            textAlign: 'right',
          }}
        >
          {formatDuration(duration)}
        </span>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
        {externalLinks && externalLinks.length > 0 && (
          <button
            onClick={() => handleExternalLink(externalLinks[0].url)}
            aria-label={`Open ${title} in ${externalLinks[0].provider}`}
            style={{
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: '#262626',
              border: '1px solid #404040',
              color: '#fafafa',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#404040';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#262626';
            }}
            title={`Listen on ${externalLinks[0].label || externalLinks[0].provider}`}
          >
            <ExternalLink style={{ width: '16px', height: '16px' }} />
          </button>
        )}
        
        {onFavoriteToggle && (
          <button
            onClick={onFavoriteToggle}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            style={{
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: isFavorite ? '#a855f7' : '#262626',
              border: isFavorite ? '1px solid #a855f7' : '1px solid #404040',
              color: '#fafafa',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              if (!isFavorite) {
                e.currentTarget.style.backgroundColor = '#404040';
              }
            }}
            onMouseLeave={(e) => {
              if (!isFavorite) {
                e.currentTarget.style.backgroundColor = '#262626';
              }
            }}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart style={{ width: '16px', height: '16px', fill: isFavorite ? 'currentColor' : 'none' }} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
