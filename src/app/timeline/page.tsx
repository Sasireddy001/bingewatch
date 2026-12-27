'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Clock, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import MediaCard from '@/components/ui/MediaCard';
import { MediaItem } from '@/types/media';
import { useMemo } from 'react';

export default function TimelinePage() {
  const { items } = useMediaStore();

  // Sort and group items by year with memoization
  const { sortedItems, itemsByYear } = useMemo(() => {
    const sortedItems = [...items].sort((a, b) => {
      const yearA = a.releaseYear || (a.createdAt ? new Date(a.createdAt).getFullYear() : 0);
      const yearB = b.releaseYear || (b.createdAt ? new Date(b.createdAt).getFullYear() : 0);
      return yearB - yearA;
    });

    // Group items by year
    const itemsByYear = sortedItems.reduce((acc: Record<number, MediaItem[]>, item: MediaItem) => {
      const year = item.releaseYear || (item.createdAt ? new Date(item.createdAt).getFullYear() : 0);
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(item);
      return acc;
    }, {} as Record<number, MediaItem[]>);

    return { sortedItems, itemsByYear };
  }, [items]);

  const years = Object.keys(itemsByYear).sort((a, b) => parseInt(b) - parseInt(a));

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-6 h-6 text-[var(--color-primary-500)]" />
            <h1 
              className="font-bold text-[var(--text-primary)]"
              style={{ 
                fontSize: 'var(--font-size-heading-xl)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              My Entertainment Journey
            </h1>
          </div>
          <p 
            className="text-[var(--text-secondary)]"
            style={{ 
              fontSize: 'var(--font-size-body-md)',
              fontFamily: 'var(--font-body)'
            }}
          >
            A timeline of my exploration through stories, worlds, and experiences.
          </p>
        </motion.div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-12 max-w-2xl mx-auto">
              <Clock className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-6" />
              <h2 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-heading-lg)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Your story starts today.
              </h2>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Every great archive begins with a single story.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--color-primary-500)] to-[var(--color-accent-500)] hidden md:block" />

            {years.map((year, yearIndex) => (
              <motion.div
                key={year}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: yearIndex * 0.1 }}
                className="mb-16"
              >
                <div className="flex items-start gap-8">
                  {/* Year Marker */}
                  <div className="hidden md:flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--color-primary-500)] to-[var(--color-accent-500)] flex items-center justify-center shadow-lg">
                      <span className="text-[var(--text-primary)] font-bold">{year}</span>
                    </div>
                    <div 
                      className="text-sm text-[var(--text-tertiary)] text-center"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      {itemsByYear[year].length} items
                    </div>
                  </div>

                  {/* Year Content */}
                  <div className="flex-1">
                    <div className="md:hidden mb-4">
                      <h3 
                        className="font-bold text-[var(--text-primary)] mb-1"
                        style={{ 
                          fontSize: 'var(--font-size-heading-lg)',
                          fontFamily: 'var(--font-heading)'
                        }}
                      >
                        {year}
                      </h3>
                      <p 
                        className="text-[var(--color-primary-500)]"
                        style={{ fontFamily: 'var(--font-body)' }}
                      >
                        {itemsByYear[year].length} items
                      </p>
                    </div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: yearIndex * 0.1 + 0.2 }}
                      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px', justifyContent: 'start' }}
                    >
                      {itemsByYear[year].map((item: MediaItem, index: number) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: yearIndex * 0.1 + index * 0.05 }}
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
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
