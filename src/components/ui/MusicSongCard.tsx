'use client';

import { motion } from 'framer-motion';
import { Star, Play } from 'lucide-react';
import Link from 'next/link';

interface MusicSongCardProps {
  id: string;
  title: string;
  album: string;
  rating?: number;
  year?: number;
  language?: string;
  isMasterpiece?: boolean;
}

export default function MusicSongCard({
  id,
  title,
  album,
  rating,
  year,
  language,
  isMasterpiece = false,
}: MusicSongCardProps) {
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
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#a855f7';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#262626';
        }}
      >
        {/* Play Button */}
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          backgroundColor: '#a855f7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          <Play style={{ width: '16px', height: '16px', color: '#ffffff', fill: '#ffffff', marginLeft: '2px' }} />
        </div>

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
              {language}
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