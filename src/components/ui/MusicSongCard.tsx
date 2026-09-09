'use client';

import { motion } from 'framer-motion';
import { Star, Play } from 'lucide-react';
import Link from 'next/link';
import { useMediaStore } from '@/store/mediaStore';
import { useAudioPlayerStore } from '@/store/audioPlayerStore';
import { useState } from 'react';

interface MusicSongCardProps {
  id: string;
  title: string;
  album: string;
  rating?: number;
  year?: number;
  language?: string;
  isMasterpiece?: boolean;
}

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

export default function MusicSongCard({
  id,
  title,
  album,
  rating,
  year,
  language,
  isMasterpiece = false,
}: MusicSongCardProps) {
  const { items } = useMediaStore();
  const { playTrack, currentTrack, isPlaying } = useAudioPlayerStore();
  const [isHovering, setIsHovering] = useState(false);

  const track = items.find(item => item.id === id);
  const isCurrentTrack = currentTrack?.id === id;
  const isCurrentlyPlaying = isCurrentTrack && isPlaying;

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    console.log('[MusicSongCard] Play clicked:', {
      id,
      title,
      hasTrack: !!track,
      isCurrentTrack,
      isPlaying,
      audioAssetId: track?.audioAssetId
    });

    if (!track) {
      console.error('[MusicSongCard] No track found for id:', id);
      return;
    }

    if (!track.audioAssetId) {
      console.error('[MusicSongCard] No audio asset for track:', track.title);
      alert('No audio file uploaded for this track');
      return;
    }

    if (isCurrentTrack) {
      // Toggle play/pause for current track
      console.log('[MusicSongCard] Toggling play/pause for current track');
      if (isPlaying) {
        useAudioPlayerStore.getState().pause();
      } else {
        useAudioPlayerStore.getState().resume();
      }
    } else {
      // Play new track
      console.log('[MusicSongCard] Playing new track:', track.title, 'with URL:', track.audioAssetId);
      playTrack(track);
    }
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
          border: isCurrentTrack ? '1px solid #a855f7' : '1px solid #262626',
          cursor: 'pointer',
          transition: 'all 0.2s ease-out'
        }}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Play Button */}
        <button
          onClick={handlePlay}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: isCurrentTrack ? '#a855f7' : '#a855f7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          {isCurrentlyPlaying ? (
            <div style={{ width: '12px', height: '12px', backgroundColor: '#ffffff', borderRadius: '2px' }} />
          ) : (
            <Play style={{ width: '16px', height: '16px', color: '#ffffff', fill: '#ffffff', marginLeft: '2px' }} />
          )}
        </button>

        {/* Song Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isCurrentTrack ? '#a855f7' : '#ffffff',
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