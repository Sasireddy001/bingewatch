'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Film } from 'lucide-react';
import { motion } from 'framer-motion';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { normalizeLanguage } from '@/lib/languageUtils';
import { CatalogLoading } from '@/components/CatalogLoading';
import { useBlobSync } from '@/hooks/useBlobSync';

export default function MoviesPage() {
  const { items, filterByType } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);
  const [viewBy, setViewBy] = useState<'all' | 'director' | 'genre' | 'language' | 'year'>('all');
  const [selectedDirector, setSelectedDirector] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync from Supabase in background (non-blocking)
  useBlobSync();

  if (!isMounted) {
    return <CatalogLoading />;
  }

  const movies = filterByType('movie');

  // Get unique values for filters (normalized) with memoization
  const genres = useMemo(() => [...new Set(movies.flatMap(item => item.genres || []))], [movies]);
  const directors = useMemo(() => [...new Set(movies.map(item => item.tags?.[0] || 'Unknown'))].filter(d => d !== 'Unknown'), [movies]);
  const languages = useMemo(() => [...new Set(movies.map(item => normalizeLanguage(item.language || 'Unknown')))].filter(l => l !== 'Unknown' && l !== ''), [movies]);

  // Group by director
  const directorsMap = useMemo(() => movies.reduce((acc, item) => {
    const director = item.tags?.[0] || 'Unknown';
    if (!acc[director]) acc[director] = [];
    acc[director].push(item);
    return acc;
  }, {} as Record<string, typeof movies>), [movies]);

  // Group by genre
  const genresMap = useMemo(() => movies.reduce((acc, item) => {
    (item.genres || []).forEach(genre => {
      if (!acc[genre]) acc[genre] = [];
      acc[genre].push(item);
    });
    return acc;
  }, {} as Record<string, typeof movies>), [movies]);

  // Group by language (normalized)
  const languagesMap = useMemo(() => movies.reduce((acc, item) => {
    const language = normalizeLanguage(item.language) || 'Unknown';
    if (!acc[language]) acc[language] = [];
    acc[language].push(item);
    return acc;
  }, {} as Record<string, typeof movies>), [movies]);

  const displayedMovies = viewBy === 'director' && selectedDirector
    ? directorsMap[selectedDirector]
    : viewBy === 'genre' && selectedGenre
    ? genresMap[selectedGenre]
    : viewBy === 'language' && selectedLanguage
    ? languagesMap[selectedLanguage]
    : viewBy === 'year'
    ? [...movies].sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0))
    : movies;

  const viewOptions = [
    { value: 'all' as const, label: 'All Movies' },
    { value: 'director' as const, label: 'By Director' },
    { value: 'genre' as const, label: 'By Genre' },
    { value: 'language' as const, label: 'By Language' },
    { value: 'year' as const, label: 'By Year' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', padding: '0 16px', width: '100%', overflowX: 'hidden' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Film style={{ width: '24px', height: '24px', color: '#a855f7' }} />
            <h1 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                fontSize: 'clamp(28px, 3.5vw, 36px)',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Movies
            </h1>
          </div>
          <p 
            style={{ 
              color: '#9ca3af',
              fontSize: 'clamp(14px, 1.6vw, 18px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Your movie collection ({movies.length} items)
          </p>
        </motion.div>

        {/* View Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '24px' }}
        >
          <SegmentedControl
            options={viewOptions}
            value={viewBy}
            onChange={(value) => {
              setViewBy(value as typeof viewBy);
              if (value === 'all') {
                setSelectedDirector('');
                setSelectedGenre('');
                setSelectedLanguage('');
              }
            }}
          />
        </motion.div>

        {/* View by Director */}
        {viewBy === 'director' && !selectedDirector && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-grid="filter"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
          >
            {directors.map((director) => {
              const directorItem = directorsMap[director][0];
              return (
                <motion.div
                  key={director}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * directors.indexOf(director) }}
                  onClick={() => setSelectedDirector(director)}
                  style={{
                    padding: '24px',
                    borderRadius: '12px',
                    backgroundColor: '#171717',
                    border: '1px solid #262626',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center'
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
                  {directorItem.directorImage && (
                    <img
                      src={directorItem.directorImage}
                      alt={director}
                      style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        marginBottom: '16px',
                        border: '3px solid #262626'
                      }}
                    />
                  )}
                  <h3 style={{ 
                    fontSize: '18px', 
                    fontWeight: '600', 
                    color: '#fafafa', 
                    marginBottom: '8px',
                    fontFamily: 'Inter, sans-serif'
                  }}>
                    {director}
                  </h3>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#9ca3af', 
                    fontFamily: 'Inter, sans-serif' 
                  }}>
                    {directorsMap[director].length} movies
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* View by Language */}
        {viewBy === 'language' && !selectedLanguage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-grid="filter"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
          >
            {languages.map((language) => (
              <motion.div
                key={language}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * languages.indexOf(language) }}
                onClick={() => setSelectedLanguage(language)}
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center'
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
                <h3 style={{ 
                  fontSize: '18px', 
                  fontWeight: '600', 
                  color: '#fafafa', 
                  marginBottom: '8px',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {language}
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#9ca3af', 
                  fontFamily: 'Inter, sans-serif' 
                }}>
                  {languagesMap[language].length} movies
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* View by Genre */}
        {viewBy === 'genre' && !selectedGenre && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            data-grid="filter"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '16px', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
          >
            {genres.map((genre) => (
              <motion.div
                key={genre}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * genres.indexOf(genre) }}
                onClick={() => setSelectedGenre(genre)}
                style={{
                  padding: '24px',
                  borderRadius: '12px',
                  backgroundColor: '#171717',
                  border: '1px solid #262626',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center'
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
                <h3 style={{ 
                  fontSize: '18px', 
                  fontWeight: '600', 
                  color: '#fafafa', 
                  marginBottom: '8px',
                  fontFamily: 'Inter, sans-serif'
                }}>
                  {genre}
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  color: '#9ca3af', 
                  fontFamily: 'Inter, sans-serif' 
                }}>
                  {genresMap[genre].length} movies
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Movies Grid */}
        {(viewBy === 'all' || viewBy === 'year' || selectedDirector || selectedGenre || selectedLanguage) && (
          <>
            {(selectedDirector || selectedGenre || selectedLanguage) && (
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold', 
                  color: '#fafafa', 
                  marginBottom: '24px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                {selectedDirector || selectedGenre || selectedLanguage}
              </motion.h2>
            )}
            {displayedMovies.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ textAlign: 'center', padding: '80px 0' }}
              >
                <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '48px', maxWidth: '42rem', margin: '0 auto' }}>
                  <Film style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 24px' }} />
                  <h2 
                    style={{ 
                      fontSize: '24px',
                      fontWeight: 'bold',
                      color: '#fafafa',
                      marginBottom: '16px',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  >
                    No movies yet
                  </h2>
                  <p 
                    style={{ 
                      color: '#9ca3af',
                      fontSize: '16px',
                      marginBottom: '32px',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  >
                    Start adding your favorite movies to build your collection.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                data-grid="media"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
              >
                {displayedMovies.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * index }}
                  >
                    <MediaCard
                      id={item.id}
                      title={item.title}
                      poster={item.poster}
                      banner={item.banner}
                      type={item.type}
                      rating={item.personalRating}
                      year={item.releaseYear}
                      whyItMattered={item.whyItMattered}
                      collections={item.collections}
                      language={item.language}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
