'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import MediaCard from '@/components/ui/MediaCard';
import SegmentedControl from '@/components/ui/SegmentedControl';

export default function GamesPage() {
  const { items, filterByType } = useMediaStore();
  const games = filterByType('game');
  const [sortBy, setSortBy] = useState<'recent' | 'rating' | 'title'>('recent');

  const sortedGames = [...games].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return (b.personalRating || 0) - (a.personalRating || 0);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'recent':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const sortOptions = [
    { value: 'recent' as const, label: 'Recent' },
    { value: 'rating' as const, label: 'Rating' },
    { value: 'title' as const, label: 'Title' },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <Gamepad2 className="w-6 h-6 text-[var(--color-primary-500)]" />
            <h1 
              className="font-bold text-[var(--text-primary)]"
              style={{ 
                fontSize: 'var(--font-size-heading-xl)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Games
            </h1>
          </div>
          <p 
            className="text-[var(--text-secondary)]"
            style={{ 
              fontSize: 'var(--font-size-body-md)',
              fontFamily: 'var(--font-body)'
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
          className="mb-8"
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
            className="text-center py-20"
          >
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-12 max-w-2xl mx-auto">
              <Gamepad2 className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-6" />
              <h2 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-heading-lg)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                No games yet
              </h2>
              <p 
                className="text-[var(--text-secondary)] mb-8"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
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
            className="grid gap-4 sm:gap-6 justify-start"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 220px))' }}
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
