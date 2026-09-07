'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Clock, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import MediaCard from '@/components/ui/MediaCard';

export default function TimelinePage() {
  const { items } = useMediaStore();
  
  // Sort items by release year (or created date if no release year)
  const sortedItems = [...items].sort((a, b) => {
    const yearA = a.releaseYear || new Date(a.createdAt).getFullYear();
    const yearB = b.releaseYear || new Date(b.createdAt).getFullYear();
    return yearB - yearA;
  });

  // Group items by year
  const itemsByYear = sortedItems.reduce((acc: any, item: any) => {
    const year = item.releaseYear || new Date(item.createdAt).getFullYear();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(item);
    return acc;
  }, {} as Record<number, any[]>);

  const years = Object.keys(itemsByYear).sort((a, b) => parseInt(b) - parseInt(a));

  return (
    <div className="min-h-screen bg-black pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 pt-24 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-6"
          >
            <Clock className="w-16 h-16 text-purple-500" />
          </motion.div>
          <h1 className="text-5xl font-bold text-white mb-4">My Entertainment Journey</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            A timeline of my exploration through stories, worlds, and experiences.
          </p>
        </motion.div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="bg-white/5 border border-white/10 rounded-3xl p-16 max-w-2xl mx-auto backdrop-blur-sm">
              <Clock className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-white mb-4">Your story starts today.</h2>
              <p className="text-gray-400 mb-8">
                Every great archive begins with a single story.
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-pink-500 hidden md:block" />

            {years.map((year, yearIndex) => (
              <motion.div
                key={year}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: yearIndex * 0.1 }}
                className="mb-16"
              >
                <div className="flex items-start gap-8">
                  {/* Year Marker */}
                  <div className="hidden md:flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
                      <span className="text-white font-bold">{year}</span>
                    </div>
                    <div className="text-sm text-gray-400 text-center">
                      {itemsByYear[year].length} items
                    </div>
                  </div>

                  {/* Year Content */}
                  <div className="flex-1">
                    <div className="md:hidden mb-4">
                      <h3 className="text-3xl font-bold text-white mb-1">{year}</h3>
                      <p className="text-purple-500">{itemsByYear[year].length} items</p>
                    </div>

                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: yearIndex * 0.1 + 0.2 }}
                      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
                    >
                      {itemsByYear[year].map((item: any, index: number) => (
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
