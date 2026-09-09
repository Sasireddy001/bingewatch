'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Play, Music, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { useAudioPlayerStore } from '@/store/audioPlayerStore';

// Normalize language codes to full names
const normalizeLanguage = (lang?: string): string => {
  if (!lang) return '';
  
  const languageMap: Record<string, string> = {
    'en': 'English',
    'ko': 'Korean',
    'ja': 'Japanese',
    'zh': 'Chinese',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'it': 'Italian',
    'pt': 'Portuguese',
    'ru': 'Russian',
    'ar': 'Arabic',
    'hi': 'Hindi',
    'tr': 'Turkish',
    'pl': 'Polish',
    'nl': 'Dutch',
    'sv': 'Swedish',
    'no': 'Norwegian',
    'da': 'Danish',
    'fi': 'Finnish',
    'el': 'Greek',
    'he': 'Hebrew',
    'th': 'Thai',
    'vi': 'Vietnamese',
    'id': 'Indonesian',
    'ms': 'Malay',
    'tl': 'Filipino',
    'uk': 'Ukrainian',
    'cs': 'Czech',
    'ro': 'Romanian',
    'hu': 'Hungarian',
    'bn': 'Bengali',
    'ta': 'Tamil',
    'te': 'Telugu',
    'mr': 'Marathi',
    'ur': 'Urdu',
    'fa': 'Persian',
  };
  
  // If it's already a full language name (not a 2-3 letter code), return as-is
  if (lang.length > 3) {
    return lang.charAt(0).toUpperCase() + lang.slice(1).toLowerCase();
  }
  
  // Convert language code to full name
  const normalized = languageMap[lang.toLowerCase()];
  return normalized || lang.charAt(0).toUpperCase() + lang.slice(1).toLowerCase();
};

export default function MusicDetailPage() {
  const params = useParams();
  const { items, updateItem } = useMediaStore();
  const { playTrack } = useAudioPlayerStore();
  const item = items.find((i) => i.id === params.id);

  const [isFavorite, setIsFavorite] = useState(item?.isFavorite || false);

  const handlePlay = () => {
    if (!item) return;
    
    if (!item.audioAssetId) {
      alert('No audio file uploaded for this track');
      return;
    }
    
    console.log('[MusicDetailPage] Playing track:', item.title, 'with URL:', item.audioAssetId);
    playTrack(item);
  };

  if (!item) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Music style={{ width: '80px', height: '80px', color: '#525252', margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Music not found</h2>
          <p style={{ color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>This music doesn't exist in your archive.</p>
          <Link href="/music" style={{ color: '#a855f7', textDecoration: 'underline', marginTop: '16px', display: 'inline-block', fontFamily: 'Inter, sans-serif' }}>
            Back to Music
          </Link>
        </div>
      </div>
    );
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    updateItem(item.id, { isFavorite: !isFavorite });
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px' }}>
      <div style={{ position: 'relative', overflow: 'hidden', height: '50vh', minHeight: '400px' }}>
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)' }} />
        )}
        
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #0a0a0a 0%, rgba(10, 10, 10, 0.7) 40%, transparent 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, #0a0a0a 0%, rgba(10, 10, 10, 0.5) 50%, transparent 100%)' }} />
        
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '32px 64px' }}>
          <div style={{ maxWidth: '100%', margin: '0 auto' }}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', flexDirection: 'column', gap: '32px', alignItems: 'flex-end' }}
            >
              <div style={{ flexShrink: 0 }}>
                <div style={{ width: '160px', aspectRatio: '1', borderRadius: '16px', overflow: 'hidden', backgroundColor: '#171717', border: '1px solid #262626', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Music style={{ width: '48px', height: '48px', color: '#525252' }} />
                    </div>
                  )}
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <span 
                      style={{
                        padding: '6px 12px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(168, 85, 247, 0.2)',
                        color: '#a855f7',
                        fontSize: '12px',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        fontFamily: 'Inter, sans-serif'
                      }}
                    >
                      Music
                    </span>
                    {item.releaseYear && (
                      <span style={{ color: '#737373', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>{item.releaseYear}</span>
                    )}
                  </div>

                  <h1 
                    style={{ 
                      fontSize: 'clamp(2rem, 4vw, 3rem)',
                      fontWeight: 'bold',
                      color: '#fafafa',
                      marginBottom: '16px',
                      fontFamily: 'Inter, sans-serif',
                      lineHeight: 1.1
                    }}
                  >
                    {item.title}
                  </h1>

                  {item.description && (
                    <p 
                      style={{ 
                        color: '#9ca3af',
                        marginBottom: '24px',
                        lineHeight: 1.6,
                        fontSize: 'clamp(14px, 1.6vw, 18px)',
                        fontFamily: 'Inter, sans-serif'
                      }}
                    >
                      {item.description}
                    </p>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                    {item.personalRating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Star style={{ width: '20px', height: '20px', color: '#fbbf24', fill: '#fbbf24' }} />
                        <span style={{ color: '#fafafa', fontWeight: '600', fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>{item.personalRating}/10</span>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <Button 
                      size="md" 
                      variant="primary" 
                      style={{ gap: '8px' }}
                      onClick={handlePlay}
                      disabled={!item.audioAssetId}
                    >
                      <Play style={{ width: '16px', height: '16px' }} />
                      {item.audioAssetId ? 'Play' : 'No Audio'}
                    </Button>
                    <button
                      onClick={toggleFavorite}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        fontWeight: '600',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: isFavorite ? '#ef4444' : '#171717',
                        color: isFavorite ? '#ffffff' : '#9ca3af',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!isFavorite) e.currentTarget.style.backgroundColor = '#262626';
                      }}
                      onMouseLeave={(e) => {
                        if (!isFavorite) e.currentTarget.style.backgroundColor = '#171717';
                      }}
                    >
                      <Heart style={{ width: '20px', height: '20px', fill: isFavorite ? 'currentColor' : 'none' }} />
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '48px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {item.whyItMattered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}
              >
                <h3 
                  style={{ 
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#fafafa',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'Inter, sans-serif'
                  }}
                >
                  <Star style={{ width: '20px', height: '20px', color: '#a855f7' }} />
                  Why It Mattered
                </h3>
                <p 
                  style={{ 
                    color: '#9ca3af',
                    lineHeight: 1.6,
                    fontFamily: 'Inter, sans-serif'
                  }}
                >
                  {item.whyItMattered}
                </p>
              </motion.div>
            )}

            {item.genres && item.genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}
              >
                <h3 
                  style={{ 
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#fafafa',
                    marginBottom: '16px',
                    fontFamily: 'Inter, sans-serif'
                  }}
                >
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
                        color: '#9ca3af',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif'
                      }}
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}
              >
                <h3 
                  style={{ 
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#fafafa',
                    marginBottom: '16px',
                    fontFamily: 'Inter, sans-serif'
                  }}
                >
                  Collections
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {item.collections.map((collection) => (
                    <span
                      key={collection}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(236, 72, 153, 0.2)',
                        color: '#ec4899',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif'
                      }}
                    >
                      {collection}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '24px' }}
            >
              <h3 
                style={{ 
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                <TrendingUp style={{ width: '20px', height: '20px', color: '#a855f7' }} />
                Details
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#737373', fontFamily: 'Inter, sans-serif' }}>Status</span>
                  <span style={{ color: '#fafafa', textTransform: 'capitalize', fontFamily: 'Inter, sans-serif' }}>{item.status}</span>
                </div>
                {item.releaseYear && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#737373', fontFamily: 'Inter, sans-serif' }}>Release Year</span>
                  <span style={{ color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>{item.releaseYear}</span>
                </div>
                )}
              </div>
            </motion.div>

            <Link
              href="/music"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#9ca3af', textDecoration: 'none', transition: 'color 0.2s', fontFamily: 'Inter, sans-serif', marginTop: '32px' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#fafafa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              <ArrowLeft style={{ width: '16px', height: '16px' }} />
              Back to Music
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
