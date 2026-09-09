'use client';

import { motion } from 'framer-motion';
import { Star, Award } from 'lucide-react';
import Link from 'next/link';
import { normalizeLanguage } from '@/lib/languageUtils';

interface MediaCardProps {
  id: string;
  title: string;
  poster: string;
  banner: string;
  type: string;
  rating?: number;
  year?: number;
  whyItMattered?: string;
  collections?: string[];
  isMasterpiece?: boolean;
  showFullDetails?: boolean;
  language?: string;
  episodeCount?: number;
}

export default function MediaCard({
  id,
  title,
  poster,
  banner,
  type,
  rating,
  year,
  whyItMattered,
  collections,
  isMasterpiece = false,
  showFullDetails = false,
  language,
  episodeCount,
}: MediaCardProps) {
  // Convert type to plural for routing
  const getTypePath = (type: string) => {
    const typeMap: Record<string, string> = {
      'movie': 'movies',
      'anime': 'anime',
      'series': 'series',
      'game': 'games',
      'music': 'music',
    };
    return typeMap[type] || type;
  };

  // Get masterpiece type based on category
  const getMasterpieceType = () => {
    if (collections && collections.includes('Masterpieces')) {
      if (collections.includes('Mind-Blowing Stories')) return 'Psychological Masterpiece';
      if (collections.includes('Peak Fiction')) return 'Storytelling Masterpiece';
      if (collections.includes('Epic Fantasy')) return 'Epic Masterpiece';
      return 'Masterpiece';
    }
    return null;
  };

  const masterpieceType = getMasterpieceType();

  return (
    <Link href={`/${getTypePath(type)}/${id}`} style={{ textDecoration: 'none' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -8, scale: 1.03 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          overflow: 'hidden',
          borderRadius: '8px',
          backgroundColor: '#171717',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          transition: 'all 0.3s ease-out',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
          e.currentTarget.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        {/* Poster - Netflix Style */}
        <div style={{ position: 'relative', aspectRatio: '2/3', width: '100%', overflow: 'hidden', backgroundColor: '#0a0a0a' }}>
          <img
            src={poster}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease-out' }}
            loading="lazy"
          />
          
          {/* Netflix-style Gradient Overlay */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.3) 50%, transparent 100%)' }} />
          
          {/* Rating Badge - Netflix Style */}
          {rating && (
            <div style={{ 
              position: 'absolute', 
              top: '8px', 
              right: '8px', 
              padding: '4px 8px', 
              borderRadius: '4px', 
              backgroundColor: 'rgba(0, 0, 0, 0.8)', 
              backdropFilter: 'blur(8px)',
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Star style={{ width: '12px', height: '12px', color: '#fbbf24', fill: '#fbbf24' }} />
              <span style={{ fontSize: 'clamp(10px, 1.1vw, 12px)', fontWeight: '600', color: '#ffffff', fontFamily: 'Inter, sans-serif' }}>{rating}</span>
            </div>
          )}

          {/* Masterpiece Badge - Netflix Style */}
          {isMasterpiece && masterpieceType && (
            <div style={{ 
              position: 'absolute', 
              top: '8px', 
              left: '8px', 
              padding: '4px 8px', 
              borderRadius: '4px', 
              background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)', 
              backdropFilter: 'blur(8px)',
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <Award style={{ width: '12px', height: '12px', color: '#ffffff', fill: '#ffffff' }} />
              <span style={{ fontSize: 'clamp(9px, 1.1vw, 10px)', fontWeight: '700', color: '#ffffff', fontFamily: 'Inter, sans-serif', lineHeight: 1, textTransform: 'uppercase' }}>
                {masterpieceType}
              </span>
            </div>
          )}
        </div>

        {/* Content - Netflix Style */}
        <div style={{ padding: '12px' }}>
          <h3
            style={{
              fontWeight: '600',
              color: '#ffffff',
              fontSize: 'clamp(11px, 1.3vw, 13px)',
              marginBottom: '4px',
              fontFamily: 'Inter, sans-serif',
              lineHeight: 1.3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {title}
          </h3>

          {year && (
            <p
              style={{
                fontSize: 'clamp(10px, 1.1vw, 11px)',
                color: '#9ca3af',
                marginBottom: '4px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '400'
              }}
            >
              {year}
            </p>
          )}

          {language && (
            <p
              style={{
                fontSize: 'clamp(10px, 1.1vw, 11px)',
                color: '#737373',
                marginBottom: '4px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '400'
              }}
            >
              {normalizeLanguage(language)}
            </p>
          )}

          {episodeCount && (
            <p
              style={{
                fontSize: 'clamp(10px, 1.1vw, 11px)',
                color: '#737373',
                marginBottom: '8px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '400'
              }}
            >
              {episodeCount} {episodeCount === 1 ? 'episode' : 'episodes'}
            </p>
          )}

          {/* Description for masterpieces */}
          {showFullDetails && whyItMattered && (
            <p
              style={{
                fontSize: '11px',
                color: '#9ca3af',
                marginBottom: '8px',
                fontFamily: 'Inter, sans-serif',
                lineHeight: 1.4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical'
              }}
            >
              {whyItMattered}
            </p>
          )}

          {collections && collections.length > 0 && !showFullDetails && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {collections.slice(0, 1).map((collection) => (
                <span
                  key={collection}
                  style={{
                    fontSize: '10px',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    color: '#9ca3af',
                    fontFamily: 'Inter, sans-serif',
                    fontWeight: '500',
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em'
                  }}
                >
                  {collection}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
