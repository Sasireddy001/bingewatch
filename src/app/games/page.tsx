'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { CatalogLoading } from '@/components/CatalogLoading';
import { useBlobSync } from '@/hooks/useBlobSync';

export default function GamesPage() {
  const { items, filterByType } = useMediaStoreV2();
  const [isMounted, setIsMounted] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title' | 'year' | 'genre'>('recent');

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync from Supabase in background (non-blocking)
  useBlobSync();

  if (!isMounted) {
    return <CatalogLoading />;
  }

  const games = filterByType('game');

  const sortedGames = useMemo(() => [...games].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'year':
        return (b.releaseYear || 0) - (a.releaseYear || 0);
      case 'genre':
        return (a.genres?.[0] || '').localeCompare(b.genres?.[0] || '');
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  }), [games, sortBy]);

  const sortOptions = [
    { value: 'recent' as const, label: 'Recent' },
    { value: 'rating' as const, label: 'Rating' },
    { value: 'title' as const, label: 'Title' },
    { value: 'year' as const, label: 'Year' },
    { value: 'genre' as const, label: 'Genre' },
  ];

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
            <Gamepad2 style={{ width: '24px', height: '24px', color: '#a855f7' }} />
            <h1 
              style={{ 
                fontSize: 'clamp(28px, 3.5vw, 36px)',
                fontWeight: 'bold',
                color: '#fafafa',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Games
            </h1>
          </div>
          <p 
            style={{ 
              color: '#9ca3af',
              fontSize: 'clamp(14px, 1.6vw, 18px)',
              fontFamily: 'Inter, sans-serif'
            }}
          >
            Your game collection ({games.length} items)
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

        {games.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', padding: '80px 0' }}
          >
            <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '48px', maxWidth: '32rem', margin: '0 auto' }}>
              <Gamepad2 style={{ width: '64px', height: '64px', color: '#525252', margin: '0 auto 24px' }} />
              <h2 
                style={{ 
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  marginBottom: '16px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                No games yet
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: '16px',
                  marginBottom: '32px',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Start adding your favorite games to build your collection.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start' }}
          >
            {sortedGames.map((item, index) => (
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
