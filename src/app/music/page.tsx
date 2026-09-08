'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Music } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';

export default function MusicPage() {
  const { items, filterByType } = useMediaStore();
  const music = filterByType('music');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title' | 'year' | 'artist' | 'genre'>('recent');
  const [filterBy, setFilterBy] = useState<'all' | 'artist' | 'album' | 'genre'>('all');
  const [selectedFilter, setSelectedFilter] = useState<string>('');

  // Get unique values for filters
  const artists = [...new Set(music.map(item => item.tags[0] || 'Unknown'))].filter(a => a !== 'Unknown');
  const albums = [...new Set(music.map(item => item.category))].filter(a => a);
  const genres = [...new Set(music.flatMap(item => item.genres))];

  const filteredMusic = music.filter(item => {
    if (filterBy === 'all') return true;
    if (filterBy === 'artist' && selectedFilter) return item.tags.includes(selectedFilter);
    if (filterBy === 'album' && selectedFilter) return item.category === selectedFilter;
    if (filterBy === 'genre' && selectedFilter) return item.genres.includes(selectedFilter);
    return true;
  });

  const sortedMusic = [...filteredMusic].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'year':
        return (b.releaseYear || 0) - (a.releaseYear || 0);
      case 'artist':
        return (a.tags[0] || '').localeCompare(b.tags[0] || '');
      case 'genre':
        return (a.genres[0] || '').localeCompare(b.genres[0] || '');
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const sortOptions = [
    { value: 'recent' as const, label: 'Recent' },
    { value: 'rating' as const, label: 'Rating' },
    { value: 'title' as const, label: 'Title' },
    { value: 'year' as const, label: 'Year' },
    { value: 'artist' as const, label: 'Artist' },
    { value: 'genre' as const, label: 'Genre' },
  ];

  const filterOptions = [
    { value: 'all' as const, label: 'All' },
    { value: 'artist' as const, label: 'Artist' },
    { value: 'album' as const, label: 'Album' },
    { value: 'genre' as const, label: 'Genre' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: '96px' }}>
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '0 24px' }}>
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
            Your music collection ({music.length} items)
          </p>
        </motion.div>

        {/* Filter Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '16px' }}
        >
          <SegmentedControl
            options={filterOptions}
            value={filterBy}
            onChange={(value) => {
              setFilterBy(value as typeof filterBy);
              setSelectedFilter('');
            }}
          />
        </motion.div>

        {/* Filter Selection */}
        {filterBy !== 'all' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{ marginBottom: '16px' }}
          >
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#171717',
                border: '1px solid #262626',
                color: '#fafafa',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                cursor: 'pointer'
              }}
            >
              <option value="">Select {filterBy}</option>
              {filterBy === 'artist' && artists.map(artist => (
                <option key={artist} value={artist}>{artist}</option>
              ))}
              {filterBy === 'album' && albums.map(album => (
                <option key={album} value={album}>{album}</option>
              ))}
              {filterBy === 'genre' && genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </motion.div>
        )}

        {/* Sort Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: '32px' }}
        >
          <SegmentedControl
            options={sortOptions}
            value={sortBy}
            onChange={(value) => setSortBy(value as typeof sortBy)}
          />
        </motion.div>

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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}
          >
            {sortedMusic.map((item, index) => (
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
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
