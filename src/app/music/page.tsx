'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Music, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import MusicSongCard from '@/components/ui/MusicSongCard';
import { normalizeLanguage } from '@/lib/languageUtils';

export default function MusicPage() {
  const { items, filterByType } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);
  const [expandedArtists, setExpandedArtists] = useState<Set<string>>(new Set());

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  const music = filterByType('music');

  const toggleArtist = (artist: string) => {
    setExpandedArtists(prev => {
      const newSet = new Set(prev);
      if (newSet.has(artist)) {
        newSet.delete(artist);
      } else {
        newSet.add(artist);
      }
      return newSet;
    });
  };

  const collapseAll = () => {
    setExpandedArtists(new Set());
  };

  // Group by artist with memoization
  const { artistsMap, artists } = useMemo(() => {
    const artistsMap = music.reduce((acc, item) => {
      const artist = item.tags?.[0] || 'Unknown';
      if (!acc[artist]) acc[artist] = [];
      acc[artist].push(item);
      return acc;
    }, {} as Record<string, typeof music>);

    const artists = Object.keys(artistsMap).sort();
    return { artistsMap, artists };
  }, [music]);

  const expandAll = () => {
    setExpandedArtists(new Set(artists));
  };
  const totalSongs = music.length;
  const totalArtists = artists.length;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', padding: '0 16px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Music style={{ width: '24px', height: '24px', color: '#a855f7' }} />
            <h1 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                fontSize: 'clamp(28px, 3.5vw, 36px)',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Music
            </h1>
          </div>
          <p 
            style={{ 
              color: '#9ca3af',
              fontSize: 'clamp(14px, 1.6vw, 18px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Artists, albums and songs from my personal listening collection
          </p>
        </motion.div>

        {/* Expand/Collapse All */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}
        >
          <button
            onClick={expandAll}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#171717',
              border: '1px solid #262626',
              color: '#fafafa',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              transition: 'all 0.2s'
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
            Expand All
          </button>
          <button
            onClick={collapseAll}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#171717',
              border: '1px solid #262626',
              color: '#fafafa',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              transition: 'all 0.2s'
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
            Collapse All
          </button>
        </motion.div>

        {/* Content */}
        {music.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '48px', maxWidth: '42rem', margin: '0 auto' }}>
              <Music style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                No music yet
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: '16px',
                  marginBottom: '32px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Start adding your favorite music to build your collection.
              </p>
            </div>
          </motion.div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {artists.map((artist, index) => {
              const artistSongs = artistsMap[artist];
              const isExpanded = expandedArtists.has(artist);
              const firstSong = artistSongs[0];
              const hasMasterpiece = artistSongs.some(song => 
                song.collections && song.collections.includes('Masterpieces')
              );

              return (
                <motion.div
                  key={artist}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * index }}
                >
                  {/* Artist Card */}
                  <motion.div
                    onClick={() => toggleArtist(artist)}
                    style={{
                      padding: '20px 24px',
                      borderRadius: '12px',
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px'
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
                    {firstSong.artistImage ? (
                      <img
                        src={firstSong.artistImage}
                        alt={artist}
                        style={{
                          width: 'clamp(48px, 6vw, 60px)',
                          height: 'clamp(48px, 6vw, 60px)',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '3px solid #262626',
                          flexShrink: 0
                        }}
                      />
                    ) : (
                      <div style={{
                        width: 'clamp(48px, 6vw, 60px)',
                        height: 'clamp(48px, 6vw, 60px)',
                        borderRadius: '50%',
                        backgroundColor: '#262626',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <Music style={{ width: '24px', height: '24px', color: '#737373' }} />
                      </div>
                    )}

                    {/* Artist Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <h3 style={{ 
                          fontSize: '18px', 
                          fontWeight: '600', 
                          color: '#fafafa', 
                          fontFamily: 'Inter, sans-serif'
                        }}>
                          {artist}
                        </h3>
                        {firstSong.externalMusicLinks && firstSong.externalMusicLinks.length > 0 && (
                          <a
                            href={firstSong.externalMusicLinks[0].url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '4px 8px',
                              borderRadius: '6px',
                              backgroundColor: '#262626',
                              border: '1px solid #404040',
                              color: '#fafafa',
                              fontSize: '12px',
                              fontFamily: 'Inter, sans-serif',
                              textDecoration: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#404040';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#262626';
                            }}
                          >
                            <ExternalLink style={{ width: '14px', height: '14px' }} />
                            Listen
                          </a>
                        )}
                      </div>
                      <p style={{ 
                        fontSize: '14px', 
                        color: '#9ca3af', 
                        fontFamily: 'Inter, sans-serif' 
                      }}>
                        {artistSongs.length} song{artistSongs.length !== 1 ? 's' : ''}
                        {firstSong.language && ` • ${normalizeLanguage(firstSong.language)}`}
                        {hasMasterpiece && ` • Masterpiece`}
                      </p>
                    </div>

                    {/* Expand/Collapse Icon */}
                    <div style={{ flexShrink: 0 }}>
                      {isExpanded ? (
                        <ChevronUp style={{ width: '24px', height: '24px', color: '#9ca3af' }} />
                      ) : (
                        <ChevronDown style={{ width: '24px', height: '24px', color: '#9ca3af' }} />
                      )}
                    </div>
                  </motion.div>

                  {/* Songs */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div style={{ paddingTop: '12px', paddingLeft: 'clamp(16px, 4vw, 24px)', paddingRight: 'clamp(16px, 4vw, 24px)' }}>
                          {artistSongs.map((song, songIndex) => (
                            <MusicSongCard
                              key={song.id}
                              id={song.id}
                              title={song.title}
                              album={song.category}
                              rating={song.personalRating}
                              year={song.releaseYear}
                              language={normalizeLanguage(song.language)}
                              isMasterpiece={song.collections && song.collections.includes('Masterpieces')}
                              externalLinks={song.externalMusicLinks}
                            />
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
