'use client';

import { useMediaStore } from '@/store/mediaStore';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Hero from '@/components/home/Hero';
import MediaCard from '@/components/ui/MediaCard';
import { Award } from 'lucide-react';

export default function HomePage() {
  const { items, filterByType } = useMediaStore();
  
  // Masterpieces: items with rating >= 9
  const masterpieces = items.filter((item) => item.personalRating && item.personalRating >= 9);
  
  // Recently Added: items sorted by createdAt date
  const recentlyAdded = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Favorites: items explicitly marked as favorite
  const favorites = items.filter((item) => item.isFavorite);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Hero Section - Controlled Height */}
      <Hero />

      {/* Masterpieces Section */}
      {masterpieces.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]">
          <div className="w-full max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-6 h-6 text-[var(--color-primary-500)]" />
                <h2 
                  className="font-bold text-[var(--text-primary)]"
                  style={{ 
                    fontSize: 'var(--font-size-heading-xl)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  Masterpieces
                </h2>
              </div>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                The highest-rated experiences in my collection ({masterpieces.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid gap-4 sm:gap-6 justify-start"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 220px))' }}
            >
              {masterpieces.slice(0, 6).map((item, index) => (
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
          </div>
        </section>
      )}

      {/* Recently Added */}
      {recentlyAdded.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-secondary)]">
          <div className="w-full max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 
                className="font-bold text-[var(--text-primary)]"
                style={{ 
                  fontSize: 'var(--font-size-heading-xl)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Recently Added
              </h2>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                The latest additions to my archive ({recentlyAdded.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid gap-4 sm:gap-6 justify-start"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 220px))' }}
            >
              {recentlyAdded.slice(0, 6).map((item, index) => (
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
          </div>
        </section>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]">
          <div className="w-full max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 
                className="font-bold text-[var(--text-primary)]"
                style={{ 
                  fontSize: 'var(--font-size-heading-xl)',
                  fontFamily: 'var(--font-heading)'
                }}
              >
                Favorites
              </h2>
              <p 
                className="text-[var(--text-secondary)]"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                My personal favorites ({favorites.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid gap-4 sm:gap-6 justify-start"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 220px))' }}
            >
              {favorites.slice(0, 6).map((item, index) => (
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
          </div>
        </section>
      )}

      {/* Browse by Category */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 
              className="font-bold text-[var(--text-primary)]"
              style={{ 
                fontSize: 'var(--font-size-heading-xl)',
                fontFamily: 'var(--font-heading)'
              }}
            >
              Browse by Category
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Movies', href: '/movies', count: filterByType('movie').length },
              { label: 'Anime', href: '/anime', count: filterByType('anime').length },
              { label: 'Series', href: '/series', count: filterByType('series').length },
              { label: 'Games', href: '/games', count: filterByType('game').length },
            ].map((category) => (
              <Link key={category.href} href={category.href}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="relative overflow-hidden rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] hover:border-[var(--border-secondary)] transition-all duration-[var(--transition-base)] p-6"
                >
                  <h3 
                    className="font-bold text-[var(--text-primary)] mb-2"
                    style={{ 
                      fontSize: 'var(--font-size-heading-lg)',
                      fontFamily: 'var(--font-heading)'
                    }}
                  >
                    {category.label}
                  </h3>
                  <p 
                    className="text-[var(--text-secondary)]"
                    style={{ 
                      fontSize: 'var(--font-size-body-sm)',
                      fontFamily: 'var(--font-body)'
                    }}
                  >
                    {category.count === 1 ? '1 item' : `${category.count} items`}
                  </p>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
