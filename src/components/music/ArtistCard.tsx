'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Music } from 'lucide-react';

interface ArtistCardProps {
  id: string;
  slug: string;
  name: string;
  image: string;
  genres: string[];
  songCount: number;
  albumCount?: number;
  language?: string;
}

export default function ArtistCard({
  id,
  slug,
  name,
  image,
  genres,
  songCount,
  albumCount,
  language,
}: ArtistCardProps) {
  return (
    <Link href={`/music/artists/${slug}`}>
      <motion.div
        whileHover={{ scale: 1.02 }}
        style={{
          padding: '20px',
          borderRadius: '16px',
          backgroundColor: '#171717',
          border: '1px solid #262626',
          cursor: 'pointer',
          transition: 'all 0.2s',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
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
        {/* Artist Image */}
        <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0a0a0a' }}>
          {image ? (
            <img
              src={image}
              alt={name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Music style={{ width: '48px', height: '48px', color: '#525252' }} />
            </div>
          )}
        </div>

        {/* Artist Info */}
        <div>
          <h3
            style={{
              fontSize: 'clamp(14px, 2vw, 18px)',
              fontWeight: '600',
              color: '#fafafa',
              marginBottom: '8px',
              fontFamily: 'Inter, sans-serif',
              lineHeight: '1.3',
            }}
          >
            {name}
          </h3>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            {genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                style={{
                  fontSize: '12px',
                  color: '#a855f7',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {genre}
              </span>
            ))}
          </div>

          <p
            style={{
              fontSize: 'clamp(12px, 1.5vw, 14px)',
              color: '#9ca3af',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {songCount} song{songCount !== 1 ? 's' : ''}
            {albumCount && ` • ${albumCount} album${albumCount !== 1 ? 's' : ''}`}
            {language && ` • ${language}`}
          </p>
        </div>
      </motion.div>
    </Link>
  );
}
