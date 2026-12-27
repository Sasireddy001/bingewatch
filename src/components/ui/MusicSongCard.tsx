'use client';

import { motion } from 'framer-motion';
import { Star, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { normalizeLanguage } from '@/lib/languageUtils';

interface MusicSongCardProps {
  id: string;
  title: string;
  album: string;
  rating?: number;
  year?: number;
  language?: string;
  isMasterpiece?: boolean;
  externalLinks?: Array<{ provider: string; url: string; label?: string }>;
}

export default function MusicSongCard({
  id,
  title,
  album,
  rating,
  year,
  language,
  isMasterpiece = false,
  externalLinks,
}: MusicSongCardProps) {
  const handleExternalLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Link href={`/music/${id}`} style={{ textDecoration: 'none' }}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ x: 8, backgroundColor: '#1f1f1f' }}
        transition={{ duration: 0.2 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          padding: '16px',
          borderRadius: '8px',
          backgroundColor: '#171717',
          border: '1px solid #262626',
          cursor: 'pointer',
          transition: 'all 0.2s ease-out'
        }}
      >
        {/* External Link Button */}
        {externalLinks && externalLinks.length > 0 && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleExternalLink(externalLinks[0].url);
            }}
            aria-label={`Open ${title} in ${externalLinks[0].provider}`}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#262626',
              border: '1px solid #404040',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#404040';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#262626';
            }}
            title={`Listen on ${externalLinks[0].label || externalLinks[0].provider}`}
          >
            <ExternalLink style={{ width: '16px', height: '16px', color: '#fafafa' }} />
          </button>
        )}

        {/* Song Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#ffffff',
            marginBottom: '4px',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {title}
          </h4>
          <p style={{
            fontSize: '12px',
            color: '#9ca3af',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {album}
          </p>
        </div>

        {/* Metadata */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
          {year && (
            <span style={{
              fontSize: '12px',
              color: '#737373',
              fontFamily: 'Inter, sans-serif'
            }}>
              {year}
            </span>
          )}
          {language && (
            <span style={{
              fontSize: '12px',
              color: '#737373',
              fontFamily: 'Inter, sans-serif'
            }}>
              {normalizeLanguage(language)}
            </span>
          )}
          {rating && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '4px',
              backgroundColor: 'rgba(251, 191, 36, 0.1)',
              border: '1px solid rgba(251, 191, 36, 0.2)'
            }}>
              <Star style={{ width: '12px', height: '12px', color: '#fbbf24', fill: '#fbbf24' }} />
              <span style={{ fontSize: '12px', fontWeight: '600', color: '#fbbf24', fontFamily: 'Inter, sans-serif' }}>
                {rating}
              </span>
            </div>
          )}
          {isMasterpiece && (
            <span style={{
              fontSize: '10px',
              padding: '2px 6px',
              borderRadius: '4px',
              background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
              color: '#ffffff',
              fontFamily: 'Inter, sans-serif',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.02em'
            }}>
              Masterpiece
            </span>
          )}
        </div>
      </motion.div>
    </Link>
  );
}