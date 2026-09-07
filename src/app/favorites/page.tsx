'use client';

import { useMediaStore } from '@/store/mediaStore';
import MediaCard from '@/components/ui/MediaCard';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FavoritesPage() {
  const { items } = useMediaStore();
  const favorites = items.filter((item) => item.isFavorite);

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
            <Heart className="w-6 h-6 text-[var(--color-accent-500)] fill-current" />
            <h1 
              className="font-bold text-[var(--text-primary)]"
              style={{ 
                fontSize: 'var(--font-size-heading-xl)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Favorites
            </h1>
          </div>
          <p 
            className="text-[var(--text-secondary)]"
            style={{ 
              fontSize: 'var(--font-size-body-md)',
              fontFamily: 'var(--font-body)'
            }}
          >
            Your personal favorites ({favorites.length} items)
          </p>
        </motion.div>
      
        {favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-12 max-w-2xl mx-auto">
              <Heart className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-6" />
              <h2 
                className="font-bold text-[var(--text-primary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-heading-lg)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                No favorites yet
              </h2>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Mark items as favorites to see them here.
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
            {favorites.map((item, index) => (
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
