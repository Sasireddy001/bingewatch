'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Film } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';

export default function MoviesPage() {
  const { items, filterByType } = useMediaStore();
  const movies = filterByType('movie');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title' | 'year' | 'genre' | 'director'>('recent');
  const [filterBy, setFilterBy] = useState<'all' | 'genre' | 'director' | 'year'>('all');
  const [selectedFilter, setSelectedFilter] = useState<string>('');

  // Get unique values for filters
  const genres = [...new Set(movies.flatMap(item => item.genres))];
  const years = [...new Set(movies.map(item => item.releaseYear))].sort((a, b) => b - a);
  const directors = [...new Set(movies.map(item => item.tags[0] || 'Unknown'))].filter(d => d !== 'Unknown');

  const filteredMovies = movies.filter(item => {
    if (filterBy === 'all') return true;
    if (filterBy === 'genre' && selectedFilter) return item.genres.includes(selectedFilter);
    if (filterBy === 'director' && selectedFilter) return item.tags.includes(selectedFilter);
    if (filterBy === 'year' && selectedFilter) return item.releaseYear === parseInt(selectedFilter);
    return true;
  });

  const sortedMovies = [...filteredMovies].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'year':
        return (b.releaseYear || 0) - (a.releaseYear || 0);
      case 'genre':
        return (a.genres[0] || '').localeCompare(b.genres[0] || '');
      case 'director':
        return (a.tags[0] || '').localeCompare(b.tags[0] || '');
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
    { value: 'genre' as const, label: 'Genre' },
    { value: 'director' as const, label: 'Director' },
  ];

  const filterOptions = [
    { value: 'all' as const, label: 'All' },
    { value: 'genre' as const, label: 'Genre' },
    { value: 'director' as const, label: 'Director' },
    { value: 'year' as const, label: 'Year' },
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
              {filterBy === 'genre' && genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
              {filterBy === 'director' && directors.map(director => (
                <option key={director} value={director}>{director}</option>
              ))}
              {filterBy === 'year' && years.map(year => (
                <option key={year} value={year.toString()}>{year}</option>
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

        {movies.length === 0 ? (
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
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}
          >
            {sortedMovies.map((item, index) => (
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
