'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star, Play, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import Button from '@/components/ui/Button';
import Link from 'next/link';

export default function Hero() {
  const { items } = useMediaStore();
  const [activeIndex, setActiveIndex] = useState(0);

  // Lana Del Rey - hardcoded featured item
  const lanaDelRey = {
    id: 'lana-del-rey-featured',
    title: 'Lana Del Rey',
    description: 'The goddess of sadness. Her music transcends time and space, touching the deepest parts of the soul.',
    type: 'music' as const,
    genres: ['Alternative', 'Indie', 'Pop'],
    poster: '/lana-del-rey.jpg',
    banner: '/lana-del-rey.jpg',
    releaseYear: 2005,
    personalRating: 10,
    createdAt: new Date(),
    isFavorite: true,
    watchHistory: [],
    collections: [],
    category: 'Indie',
    tags: ['favorite', 'goddess'],
    platform: '',
    runtime: 0,
    whyItMattered: 'The goddess of sadness. Her music transcends time and space, touching the deepest parts of the soul.'
  };

  // Use actual items from store, limit to top rated, plus Lana Del Rey
  const featuredItems = items
    .filter(item => item.personalRating && item.personalRating >= 9)
    .filter(item => ['Attack on Titan', 'Fight Club', 'Game of Thrones'].includes(item.title))
    .sort((a, b) => (b.personalRating || 0) - (a.personalRating || 0))
    .slice(0, 3);

  // Always include Lana Del Rey first
  const allFeaturedItems = [lanaDelRey, ...featuredItems];

  useEffect(() => {
    if (allFeaturedItems.length > 1) {
      const interval = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % allFeaturedItems.length);
      }, 12000);
      return () => clearInterval(interval);
    }
  }, [allFeaturedItems.length]);

  if (allFeaturedItems.length === 0) {
    return null;
  }

  const currentItem = allFeaturedItems[activeIndex];

  // Convert type to plural for routing
  const getTypePath = (type: string) => {
    const typeMap: Record<string, string> = {
      'movie': 'movies',
      'anime': 'anime',
      'series': 'series',
      'game': 'games',
      'music': 'music',
    };
    return typeMap[type] || type;
  };

  return (
    <section className="relative overflow-hidden bg-[#141414] h-[60vh] min-h-[400px] sm:h-[70vh]">
      <AnimatePresence mode="wait">
        {allFeaturedItems.map((item, index) => (
          activeIndex === index && (
            <motion.div
              key={`${item.id}-${index}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              {/* Backdrop Image */}
              <motion.img
                key={`img-${item.id}-${index}`}
                src={item.banner}
                alt={item.title}
                initial={{ scale: 1 }}
                animate={{ scale: 1.05 }}
                transition={{ duration: 12, ease: "linear" }}
                className="absolute w-full h-full object-cover z-10"
              />
              
              {/* Dark Gradient Overlay - Netflix Style */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent z-20" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-transparent z-20" />
              
              {/* Content Overlay - Netflix Style */}
              <div className="relative z-30 h-full flex items-end px-4 py-6 sm:px-8 sm:py-8 lg:px-16 lg:py-12">
                <div className="max-w-2xl w-full">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-3 sm:mb-4"
                  >
                    <span className="inline-block px-3 py-1.5 rounded-full bg-red-600/90 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest border border-white/20">
                      {item.type}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="font-extrabold text-white mb-3 sm:mb-4 tracking-tight leading-tight text-3xl sm:text-4xl lg:text-5xl xl:text-[56px]"
                  >
                    {item.title}
                  </motion.h1>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4"
                  >
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={`${item.id}-star-${i}`} className="w-3 h-3 sm:w-4 sm:h-4 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-sm sm:text-base font-bold text-white">{item.personalRating}/10</span>
                    <span className="text-white/80 text-xs sm:text-sm mx-1 sm:mx-2">•</span>
                    <span className="text-white/80 text-xs sm:text-sm">
                      {item.genres ? item.genres.join(' • ') : 'Alternative • Indie • Pop'}
                    </span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-gray-200 mb-4 sm:mb-6 leading-relaxed max-w-lg text-sm sm:text-base"
                  >
                    {item.whyItMattered || item.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-wrap gap-2 sm:gap-3"
                  >
                    {item.id === 'lana-del-rey-featured' ? (
                      <Link href="/music" className="no-underline">
                        <Button size="md" variant="primary" className="gap-2 text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5">
                          <Play className="w-3 h-3 sm:w-4 sm:h-4" />
                          Explore Music
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/${getTypePath(item.type)}/${item.id}`} className="no-underline">
                        <Button size="md" variant="primary" className="gap-2 text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5">
                          <Play className="w-3 h-3 sm:w-4 sm:h-4" />
                          Explore
                        </Button>
                      </Link>
                    )}
                    <Button size="md" variant="secondary" className="gap-2 text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5">
                      <Award className="w-3 h-3 sm:w-4 sm:h-4" />
                      Save
                    </Button>
                  </motion.div>
                </div>
              </div>

              {/* Slide Indicators */}
              <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                {allFeaturedItems.map((_, idx) => (
                  <button
                    key={`indicator-${idx}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1 rounded-full transition-all duration-300 cursor-pointer border-none ${
                      idx === activeIndex ? 'bg-white w-8 sm:w-12' : 'bg-white/40 w-4 sm:w-6'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </motion.div>
          )
        ))}
      </AnimatePresence>
    </section>
  );
}
