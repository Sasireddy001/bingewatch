'use client';

import { useMediaStore } from '@/store/mediaStore';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Hero from '@/components/home/Hero';
import MediaCard from '@/components/ui/MediaCard';
import { Award } from 'lucide-react';

export default function HomePage() {
  const { items, filterByType } = useMediaStore();
  
  // Masterpieces: items in the Masterpieces collection
  const masterpieces = items.filter((item) => item.collections && item.collections.includes('Masterpieces'));
  
  // Recently Added: items sorted by createdAt date
  const recentlyAdded = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Favorites: items explicitly marked as favorite
  const favorites = items.filter((item) => item.isFavorite);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Hero Section - Controlled Height */}
      <Hero />

      {/* Masterpieces Section */}
      {masterpieces.length > 0 && (
        <section className="px-4 py-16 bg-[#0a0a0a] sm:px-6 lg:px-8">
          <div className="w-full max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-6 h-6 text-purple-500" />
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#fafafa] font-inter">
                  Masterpieces
                </h2>
              </div>
              <p className="text-sm sm:text-base lg:text-lg text-[#9ca3af] font-inter">
                The highest-rated experiences in my collection ({masterpieces.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4"
            >
              {masterpieces.map((item, index) => (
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
        <section className="px-4 py-16 bg-[#171717] sm:px-6 lg:px-8">
          <div className="w-full max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#fafafa] font-inter">
                Recently Added
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-[#9ca3af] font-inter">
                The latest additions to my archive ({recentlyAdded.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4"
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
        <section className="px-4 py-16 bg-[#0a0a0a] sm:px-6 lg:px-8">
          <div className="w-full max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#fafafa] font-inter">
                Favorites
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-[#9ca3af] font-inter">
                My personal favorites ({favorites.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4"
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
      <section className="px-4 py-16 bg-[#0a0a0a] sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#fafafa] font-inter">
              Browse by Category
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[
              { label: 'Movies', href: '/movies', count: filterByType('movie').length },
              { label: 'Anime', href: '/anime', count: filterByType('anime').length },
              { label: 'Series', href: '/series', count: filterByType('series').length },
              { label: 'Games', href: '/games', count: filterByType('game').length },
              { label: 'Music', href: '/music', count: filterByType('music').length },
            ].map((category) => (
              <Link key={category.href} href={category.href} className="no-underline">
                <motion.div
                  whileHover={{ y: -4 }}
                  className="relative overflow-hidden rounded-2xl bg-[#171717] border border-[#262626] p-6 transition-all duration-200 cursor-pointer hover:border-[#404040]"
                >
                  <h3 className="text-xl font-bold text-[#fafafa] mb-2 font-inter">
                    {category.label}
                  </h3>
                  <p className="text-sm text-[#9ca3af] font-inter">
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
