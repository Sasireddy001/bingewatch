'use client';

import { motion } from 'framer-motion';
import { Star, Heart, Calendar, Clock, Film, Tv, TrendingUp, ArrowLeft, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { MediaItem, MediaType } from '@/types/media';

interface MediaDetailPageProps {
  item: MediaItem;
  mediaType: MediaType;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  backLink: string;
  backLabel: string;
}

export default function MediaDetailPage({
  item,
  mediaType,
  onToggleFavorite,
  isFavorite,
  backLink,
  backLabel,
}: MediaDetailPageProps) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    const checkDesktop = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setIsDesktop(window.innerWidth >= 768), 250);
    };
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkDesktop);
    };
  }, []);

  const getMediaIcon = () => {
    switch (mediaType) {
      case 'movie':
        return <Film style={{ width: '48px', height: '48px', color: '#525252' }} />;
      case 'anime':
      case 'series':
        return <Tv style={{ width: '48px', height: '48px', color: '#525252' }} />;
      default:
        return <Film style={{ width: '48px', height: '48px', color: '#525252' }} />;
    }
  };

  const getMediaLabel = () => {
    switch (mediaType) {
      case 'movie':
        return 'Movie';
      case 'anime':
        return 'Anime';
      case 'series':
        return 'Series';
      default:
        return 'Media';
    }
  };

  const getMediaSpecificMetadata = () => {
    const metadata: Array<{ label: string; value: string | number | undefined }> = [];

    // Common fields
    if (item.status) {
      metadata.push({ label: 'Status', value: item.status });
    }
    if (item.releaseYear) {
      metadata.push({ label: 'Release Year', value: item.releaseYear });
    }
    if (item.runtime) {
      metadata.push({ label: 'Runtime', value: `${item.runtime} min` });
    }
    if (item.language) {
      metadata.push({ label: 'Language', value: item.language });
    }

    // Anime-specific
    if (mediaType === 'anime' && item.providerMetadata) {
      if (item.providerMetadata.episodes) {
        metadata.push({ label: 'Episodes', value: item.providerMetadata.episodes });
      }
      if (item.providerMetadata.format) {
        metadata.push({ label: 'Format', value: item.providerMetadata.format });
      }
      if (item.providerMetadata.studios && item.providerMetadata.studios.length > 0) {
        metadata.push({ label: 'Studios', value: item.providerMetadata.studios.join(', ') });
      }
    }

    // Series-specific
    if (mediaType === 'series' && item.providerMetadata) {
      if (item.providerMetadata.seasons) {
        metadata.push({ label: 'Seasons', value: item.providerMetadata.seasons });
      }
      if (item.providerMetadata.episodes) {
        metadata.push({ label: 'Episodes', value: item.providerMetadata.episodes });
      }
    }

    return metadata;
  };

  const metadata = getMediaSpecificMetadata();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px' }}>
      {/* Cinematic Hero */}
      <div style={{ position: 'relative', overflow: 'hidden', height: 'clamp(50vh, 70vh, 85vh)', minHeight: '400px' }}>
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0, zIndex: 0 }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)', position: 'absolute', inset: 0, zIndex: 0 }} />
        )}
        
        {/* Gradient Overlays */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10, 10, 10, 1) 0%, rgba(10, 10, 10, 0.7) 40%, transparent 100%)', zIndex: 10 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10, 10, 10, 1) 0%, rgba(10, 10, 10, 0.5) 50%, transparent 100%)', zIndex: 10 }} />
        
        {/* Hero Content */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(16px, 2vw, 64px) clamp(24px, 3vw, 64px)', zIndex: 20 }}>
          <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', flexDirection: 'row', gap: 'clamp(16px, 2vw, 32px)', alignItems: 'flex-end' }}
            >
              {/* Poster - Hidden on mobile, shown on desktop */}
              {isDesktop && (
                <div style={{ flexShrink: 0, marginBottom: '16px' }}>
                  <div style={{ width: 'clamp(140px, 15vw, 224px)', aspectRatio: '2/3', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#171717', border: '1px solid #262626', boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)' }}>
                    {item.poster ? (
                      <img
                        src={item.poster}
                        alt={item.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#171717' }}>
                        {getMediaIcon()}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Info */}
              <div style={{ flex: 1, paddingBottom: '16px' }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  {/* Type Badge */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ 
                      padding: '8px 16px', 
                      borderRadius: '6px', 
                      backgroundColor: 'rgba(168, 85, 247, 0.15)',
                      backdropFilter: 'blur(10px)',
                      WebkitBackdropFilter: 'blur(10px)',
                      border: '1px solid rgba(168, 85, 247, 0.3)',
                      color: '#ffffff', 
                      fontSize: 'clamp(11px, 1.1vw, 12px)', 
                      fontWeight: '600', 
                      textTransform: 'uppercase', 
                      letterSpacing: '0.08em',
                      fontFamily: 'Inter, sans-serif'
                    }}>
                      {getMediaLabel()}
                    </span>
                    {item.releaseYear && (
                      <span style={{ color: '#a3a3a3', fontSize: 'clamp(12px, 1.4vw, 14px)', fontFamily: 'Inter, sans-serif' }}>{item.releaseYear}</span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 style={{ 
                    fontWeight: '800',
                    color: '#fafafa',
                    fontFamily: 'Inter, sans-serif',
                    lineHeight: 1.1,
                    fontSize: 'clamp(24px, 4vw, 48px)',
                    letterSpacing: '-0.02em'
                  }}>
                    {item.title}
                  </h1>

                  {/* Metadata Row */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', fontSize: 'clamp(12px, 1.4vw, 14px)' }}>
                    {item.personalRating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Star style={{ width: '16px', height: '16px', color: '#fbbf24', fill: '#fbbf24' }} />
                        <span style={{ color: '#fafafa', fontWeight: '600', fontFamily: 'Inter, sans-serif' }}>{item.personalRating}/10</span>
                      </div>
                    )}
                    {item.runtime && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#a3a3a3' }}>
                        <Clock style={{ width: '16px', height: '16px' }} />
                        <span style={{ fontFamily: 'Inter, sans-serif' }}>{item.runtime} min</span>
                      </div>
                    )}
                    {item.genres && item.genres.length > 0 && (
                      <div style={{ color: '#a3a3a3', fontFamily: 'Inter, sans-serif' }}>
                        {item.genres.slice(0, 3).join(' • ')}
                      </div>
                    )}
                  </div>

                  {/* Description - Hidden on mobile, shown on desktop */}
                  {isDesktop && item.description && (
                    <p style={{ 
                      color: '#d4d4d4',
                      lineHeight: 1.6,
                      fontSize: 'clamp(14px, 1.5vw, 16px)',
                      fontFamily: 'Inter, sans-serif',
                      maxWidth: 'clamp(100%, 500px, 700px)'
                    }}>
                      {item.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    <button
                      onClick={onToggleFavorite}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: isFavorite 
                          ? 'rgba(168, 85, 247, 0.2)' 
                          : 'rgba(255, 255, 255, 0.05)',
                        border: isFavorite 
                          ? '1px solid rgba(168, 85, 247, 0.4)' 
                          : '1px solid rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        color: '#ffffff',
                        fontWeight: '600',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => {
                        if (isFavorite) {
                          e.currentTarget.style.background = 'rgba(168, 85, 247, 0.3)';
                          e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                        } else {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (isFavorite) {
                          e.currentTarget.style.background = 'rgba(168, 85, 247, 0.2)';
                          e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.4)';
                        } else {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                        }
                      }}
                    >
                      <Heart style={{ width: '20px', height: '20px', fill: isFavorite ? 'currentColor' : 'none' }} />
                      {isFavorite ? 'Favorited' : 'Favorite'}
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Information Section */}
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: 'clamp(32px, 4vw, 64px) 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '32px' }}>
          {/* Left Column - Overview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}
            >
              <h3 style={{ fontWeight: 'bold', color: '#fafafa', marginBottom: '16px', fontSize: 'clamp(18px, 2vw, 24px)', fontFamily: 'Inter, sans-serif' }}>
                Overview
              </h3>
              <p style={{ color: '#a3a3a3', lineHeight: 1.8, fontSize: 'clamp(14px, 1.5vw, 16px)', fontFamily: 'Inter, sans-serif' }}>
                {item.description}
              </p>
            </motion.div>

            {/* Genres */}
            {item.genres && item.genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}
              >
                <h3 style={{ fontWeight: 'bold', color: '#fafafa', marginBottom: '16px', fontSize: 'clamp(18px, 2vw, 24px)', fontFamily: 'Inter, sans-serif' }}>
                  Genres
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {item.genres.map((genre) => (
                    <span
                      key={genre}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '9999px',
                        backgroundColor: '#262626',
                        color: '#d4d4d4',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: '500'
                      }}
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Why It Mattered */}
            {item.whyItMattered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}
              >
                <h3 style={{ fontWeight: 'bold', color: '#fafafa', marginBottom: '16px', fontSize: 'clamp(18px, 2vw, 24px)', display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'Inter, sans-serif' }}>
                  <Star style={{ width: '20px', height: '20px', color: '#a855f7' }} />
                  Why It Mattered
                </h3>
                <p style={{ color: '#a3a3a3', lineHeight: 1.8, fontSize: 'clamp(14px, 1.5vw, 16px)', fontFamily: 'Inter, sans-serif' }}>
                  {item.whyItMattered}
                </p>
              </motion.div>
            )}

            {/* Collections */}
            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}
              >
                <h3 style={{ fontWeight: 'bold', color: '#fafafa', marginBottom: '16px', fontSize: 'clamp(18px, 2vw, 24px)', fontFamily: 'Inter, sans-serif' }}>
                  Collections
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {Array.isArray(item.collections) ? item.collections.map((collection) => (
                    <span
                      key={collection}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(168, 85, 247, 0.15)',
                        backdropFilter: 'blur(10px)',
                        WebkitBackdropFilter: 'blur(10px)',
                        border: '1px solid rgba(168, 85, 247, 0.3)',
                        color: '#d8b4fe',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: '500'
                      }}
                    >
                      {collection}
                    </span>
                  )) : null}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}
            >
              <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #262626' }}>
                <h1 style={{ fontWeight: '800', color: '#fafafa', marginBottom: '12px', fontSize: 'clamp(20px, 3vw, 32px)', fontFamily: 'Inter, sans-serif', lineHeight: 1.2 }}>
                  {item.title}
                </h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ padding: '8px 16px', borderRadius: '6px', backgroundColor: 'rgba(168, 85, 247, 0.15)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#ffffff', fontSize: '14px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'Inter, sans-serif' }}>
                    {getMediaLabel()}
                  </span>
                  {item.releaseYear && (
                    <span style={{ color: '#a3a3a3', fontSize: '14px', fontWeight: '500', fontFamily: 'Inter, sans-serif' }}>{item.releaseYear}</span>
                  )}
                </div>
              </div>
              
              <h3 style={{ fontWeight: 'bold', color: '#fafafa', marginBottom: '24px', fontSize: 'clamp(16px, 2vw, 18px)', display: 'flex', alignItems: 'center', gap: '12px', fontFamily: 'Inter, sans-serif' }}>
                <TrendingUp style={{ width: '20px', height: '20px', color: '#a855f7' }} />
                Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {metadata.map((meta) => (
                  <div key={meta.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #262626' }}>
                    <span style={{ color: '#737373', fontWeight: '500', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>{meta.label}</span>
                    <span style={{ color: '#fafafa', fontWeight: '600', fontSize: '14px', textAlign: 'right', fontFamily: 'Inter, sans-serif' }}>{meta.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Back Button */}
            <Link
              href={backLink}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#737373', textDecoration: 'none', fontSize: '14px', fontWeight: '500', fontFamily: 'Inter, sans-serif', transition: 'color 0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#fafafa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#737373';
              }}
            >
              <ArrowLeft style={{ width: '16px', height: '16px' }} />
              Back to {backLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
