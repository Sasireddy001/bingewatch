'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Tv } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';

export default function SeriesPage() {
  const { items, filterByType } = useMediaStore();
  const series = filterByType('series');
  const [viewBy, setViewBy] = useState<'all' | 'network' | 'genre' | 'language' | 'episodes' | 'year'>('all');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');

  // Get unique values for filters
  const genres = [...new Set(series.flatMap(item => item.genres))];
  const networks = [...new Set(series.map(item => item.tags[0] || 'Unknown'))].filter(n => n !== 'Unknown');
  const languages = [...new Set(series.map(item => item.language || 'Unknown'))].filter(l => l !== 'Unknown');

  // Group by network
  const networksMap = series.reduce((acc, item) => {
    const network = item.tags[0] || 'Unknown';
    if (!acc[network]) acc[network] = [];
    acc[network].push(item);
    return acc;
  }, {} as Record<string, typeof series>);

  // Group by genre
  const genresMap = series.reduce((acc, item) => {
    item.genres.forEach(genre => {
      if (!acc[genre]) acc[genre] = [];
      acc[genre].push(item);
    });
    return acc;
  }, {} as Record<string, typeof series>);

  // Group by language
  const languagesMap = series.reduce((acc, item) => {
    const language = item.language || 'Unknown';
    if (!acc[language]) acc[language] = [];
    acc[language].push(item);
    return acc;
  }, {} as Record<string, typeof series>);

  const displayedSeries = viewBy === 'network' && selectedNetwork
    ? networksMap[selectedNetwork]
    : viewBy === 'genre' && selectedGenre
    ? genresMap[selectedGenre]
    : viewBy === 'language' && selectedLanguage
    ? languagesMap[selectedLanguage]
    : viewBy === 'episodes'
    ? [...series].sort((a, b) => (b.providerMetadata?.episodes || 0) - (a.providerMetadata?.episodes || 0))
    : viewBy === 'year'
    ? [...series].sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0))
    : series;

  const viewOptions = [
    { value: 'all' as const, label: 'All Series' },
    { value: 'network' as const, label: 'By Network' },
    { value: 'genre' as const, label: 'By Genre' },
    { value: 'language' as const, label: 'By Language' },
    { value: 'episodes' as const, label: 'By Episodes' },
    { value: 'year' as const, label: 'By Year' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: '96px' }} className="page-header">
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 24px' }} className="page-content">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '32px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Tv style={{ width: '24px', height: '24px', color: '#a855f7' }} />
            <h1 
              style={{ 
                fontWeight: 'bold',
                color: '#fafafa',
                fontSize: 'clamp(28px, 3.5vw, 36px)',
                fontFamily: 'Manrope, sans-serif'
              }}
            >
              Series
            </h1>
          </div>
          <p 
            style={{ 
              color: '#a3a3a3',
              fontSize: 'clamp(14px, 1.6vw, 16px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Your TV series collection ({series.length} items)
          </p>
        </motion.div>

        {/* View Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '16px' }}
        >
          <SegmentedControl
            options={viewOptions}
            value={viewBy}
            onChange={(value) => {
              setViewBy(value as typeof viewBy);
              setSelectedNetwork('');
              setSelectedGenre('');
              setSelectedLanguage('');
            }}
          />
        </motion.div>

        {/* Back button when viewing specific network/genre/language */}
        {(selectedNetwork || selectedGenre || selectedLanguage || viewBy === 'episodes' || viewBy === 'year') && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              setSelectedNetwork('');
              setSelectedGenre('');
              setSelectedLanguage('');
              if (viewBy === 'episodes' || viewBy === 'year') setViewBy('all');
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#171717',
              border: '1px solid #262626',
              color: '#fafafa',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: 'pointer',
              marginBottom: '24px'
            }}
          >
            ← Back to {viewBy === 'network' ? 'Networks' : viewBy === 'genre' ? 'Genres' : viewBy === 'language' ? 'Languages' : viewBy === 'episodes' ? 'All Series' : viewBy === 'year' ? 'All Series' : 'All Series'}
          </motion.button>
        )}

        {/* View by Network */}
        {viewBy === 'network' && !selectedNetwork && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="filter-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}
          >
            {networks.map((network) => {
              const networkItem = networksMap[network][0];
              return (
                <motion.div
                  key={network}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * networks.indexOf(network) }}
                  onClick={() => setSelectedNetwork(network)}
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
                  {networkItem.networkImage && (
                    <img
                      src={networkItem.networkImage}
                      alt={network}
                      style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '8px',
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
                    {network}
                  </h3>
                  <p style={{ 
                    fontSize: '14px', 
                    color: '#9ca3af', 
                    fontFamily: 'Inter, sans-serif' 
                  }}>
                    {networksMap[network].length} series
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
            className="filter-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}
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
                  {languagesMap[language].length} series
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
            className="filter-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}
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
                  {genresMap[genre].length} series
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Series Grid */}
        {(viewBy === 'all' || viewBy === 'episodes' || viewBy === 'year' || selectedNetwork || selectedGenre || selectedLanguage) && (
          <>
            {(selectedNetwork || selectedGenre || selectedLanguage) && (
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
                {selectedNetwork || selectedGenre || selectedLanguage}
              </motion.h2>
            )}
            {viewBy === 'episodes' && (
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
                By Episodes
              </motion.h2>
            )}
            {viewBy === 'year' && (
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
                By Year
              </motion.h2>
            )}
            {displayedSeries.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ textAlign: 'center', padding: '80px 0' }}
              >
                <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '48px', maxWidth: '42rem', margin: '0 auto' }}>
                  <Tv style={{ width: '64px', height: '64px', color: '#737373', margin: '0 auto 24px' }} />
                  <h2 
                    style={{ 
                      fontWeight: 'bold',
                      color: '#fafafa',
                      marginBottom: '16px',
                      fontSize: 'clamp(24px, 3vw, 30px)',
                      fontFamily: 'Manrope, sans-serif'
                    }}
                  >
                    No series yet
                  </h2>
                  <p 
                    style={{ 
                      color: '#a3a3a3',
                      marginBottom: '32px',
                      fontSize: 'clamp(14px, 1.6vw, 16px)',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  >
                    Start adding your favorite series to build your collection.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="media-grid"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}
              >
                {displayedSeries.map((item, index) => (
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
                      episodeCount={viewBy === 'episodes' ? item.providerMetadata?.episodes : undefined}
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
