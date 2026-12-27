'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Music, Heart, Calendar, Play } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import SongRow from '@/components/music/SongRow';

export default function ArtistDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { items, updateItem } = useMediaStoreV2();
  
  if (!slug) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Invalid artist</h2>
          <Link href="/music" className="text-[var(--color-primary-500)] hover:underline">Back to Music</Link>
        </div>
      </div>
    );
  }

  // Find all songs by this artist (using tags[0] as artist name)
  const artistSongs = items.filter((item: any) => 
    item.type === 'music' && item.tags[0] === slug
  );

  if (artistSongs.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <Music className="w-20 h-20 text-[var(--text-tertiary)] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Artist not found</h2>
          <p className="text-[var(--text-secondary)] mb-4">This artist doesn't exist in your collection.</p>
          <Link href="/music" className="text-[var(--color-primary-500)] hover:underline">Back to Music</Link>
        </div>
      </div>
    );
  }

  const artistName = slug;
  const firstSong = artistSongs[0];
  const [isFavorite, setIsFavorite] = useState(firstSong?.isFavorite || false);

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    // Update all songs by this artist
    artistSongs.forEach((song: any) => {
      updateItem(song.id, { isFavorite: !isFavorite });
    });
  };

  // Group songs by album (using category)
  const albumsMap = artistSongs.reduce((acc, song) => {
    const album = song.category || 'Unknown';
    if (!acc[album]) acc[album] = [];
    acc[album].push(song);
    return acc;
  }, {} as Record<string, typeof artistSongs>);

  const albums = Object.keys(albumsMap).sort();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      {/* Hero */}
      <div className="relative overflow-hidden" style={{ height: 'clamp(40vh, 60vh, 70vh)', minHeight: '400px' }}>
        {firstSong.artistImage ? (
          <img
            src={firstSong.artistImage}
            alt={artistName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--color-primary-500)]/20 to-[var(--color-accent-500)]/20" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full bg-[var(--color-primary-500)]/20 text-[var(--color-primary-400)] text-xs font-semibold uppercase tracking-wider">
                  Artist
                </span>
                {firstSong.releaseYear && (
                  <span className="text-[var(--text-tertiary)] text-sm">{firstSong.releaseYear}</span>
                )}
              </div>

              <h1 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'clamp(32px, 5vw, 64px)',
                  fontFamily: 'var(--font-display)',
                  lineHeight: '1.1'
                }}
              >
                {artistName}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mb-6">
                {firstSong.genres && firstSong.genres.length > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    {firstSong.genres.slice(0, 3).join(' • ')}
                  </div>
                )}
                <div className="flex items-center gap-2 text-[var(--text-tertiary)] text-sm">
                  {artistSongs.length} song{artistSongs.length !== 1 ? 's' : ''}
                  {albums.length > 0 && ` • ${albums.length} album${albums.length !== 1 ? 's' : ''}`}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={toggleFavorite}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    isFavorite
                      ? 'bg-[var(--color-accent-500)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                  {isFavorite ? 'Favorited' : 'Favorite'}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Albums */}
        {albums.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6" style={{ fontFamily: 'var(--font-display)' }}>
              Albums
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {albums.map((album) => (
                <Link
                  key={album}
                  href={`/music/albums/${encodeURIComponent(album)}`}
                  className="block"
                >
                  <div
                    style={{
                      padding: '16px',
                      borderRadius: '16px',
                      backgroundColor: '#171717',
                      border: '1px solid #262626',
                      cursor: 'pointer',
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
                    <div style={{ aspectRatio: '1/1', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0a0a0a', marginBottom: '12px' }}>
                      {albumsMap[album][0].banner ? (
                        <img
                          src={albumsMap[album][0].banner}
                          alt={album}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Music style={{ width: '32px', height: '32px', color: '#525252' }} />
                        </div>
                      )}
                    </div>
                    <h3 className="font-semibold text-[var(--text-primary)] mb-1" style={{ fontSize: 'clamp(14px, 2vw, 16px)' }}>
                      {album}
                    </h3>
                    <p className="text-sm text-[var(--text-tertiary)]">
                      {albumsMap[album].length} tracks
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* All Songs */}
        <section>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6" style={{ fontFamily: 'var(--font-display)' }}>
            All Songs
          </h2>
          <div className="flex flex-col gap-2">
            {artistSongs.map((song, index) => (
              <SongRow
                key={song.id}
                id={song.id}
                slug={song.id}
                title={song.title}
                artistName={artistName}
                albumName={song.category}
                artwork={song.poster}
                duration={song.duration}
                trackNumber={index + 1}
                externalLinks={song.externalMusicLinks}
                isFavorite={song.isFavorite}
                onFavoriteToggle={() => {
                  updateItem(song.id, { isFavorite: !song.isFavorite });
                }}
              />
            ))}
          </div>
        </section>

        {/* Back */}
        <div className="mt-12">
          <Link
            href="/music"
            className="inline-flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Back to Music
          </Link>
        </div>
      </div>
    </div>
  );
}
