'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Disc } from 'lucide-react';

interface AlbumCardProps {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  artwork: string;
  releaseYear: number;
  trackCount: number;
  genre?: string;
}

export default function AlbumCard({
  id,
  slug,
  title,
  artistName,
  artwork,
  releaseYear,
  trackCount,
  genre,
}: AlbumCardProps) {
  return (
    <Link href={`/music/albums/${slug}`}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        style={{
          padding: '16px',
          borderRadius: '16px',
          backgroundColor: '#171717',
          border: '1px solid #262626',
          cursor: 'pointer',
          transition: 'all 0.2s',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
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
        {/* Album Artwork */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0a0a0a' }}>
          {artwork ? (
            <img
              src={artwork}
              alt={title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Disc style={{ width: '48px', height: '48px', color: '#525252' }} />
            </div>
          )}
        </div>

        {/* Album Info */}
        <div>
          <h3
            style={{
              fontSize: 'clamp(14px, 2vw, 16px)',
              fontWeight: '600',
              color: '#fafafa',
              marginBottom: '4px',
              fontFamily: 'Inter, sans-serif',
              lineHeight: '1.3',
            }}
          >
            {title}
          </h3>
          
          <p
            style={{
              fontSize: 'clamp(12px, 1.5vw, 14px)',
              color: '#9ca3af',
              fontFamily: 'Inter, sans-serif',
              marginBottom: '4px',
            }}
          >
            {artistName}
          </p>

          <p
            style={{
              fontSize: 'clamp(11px, 1.4vw, 12px)',
              color: '#737373',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {releaseYear} • {trackCount} tracks
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
