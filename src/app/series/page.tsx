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
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title' | 'year' | 'genre'>('recent');

  const sortedSeries = [...series].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'year':
        return (b.releaseYear || 0) - (a.releaseYear || 0);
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

        {/* Sort Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ marginBottom: '32px' }}
        >
          <SegmentedControl
            options={sortOptions}
            value={sortBy}
            onChange={(value) => setSortBy(value as typeof sortBy)}
          />
        </motion.div>

        {series.length === 0 ? (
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
            transition={{ delay: 0.2 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 180px))', gap: '12px', justifyContent: 'start' }}
          >
            {sortedSeries.map((item, index) => (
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
