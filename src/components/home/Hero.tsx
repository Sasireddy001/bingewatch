'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star, Play, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';

const featuredItems = [
  {
    id: 'fight-club',
    title: 'Fight Club',
    description: 'A psychological masterpiece that changed how I think about identity and society.',
    quote: 'The story begins as survival horror and evolves into something far larger.',
    genres: ['Action', 'Drama', 'Thriller'],
    type: 'movie',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkJzb17zJ.jpg',
    rating: 9.4,
    year: 1999,
  },
  {
    id: 'attack-on-titan',
    title: 'Attack on Titan',
    description: 'One of the most ambitious stories I have ever experienced.',
    quote: 'The story begins as survival horror and evolves into something far larger.',
    genres: ['Action', 'Drama', 'Mystery', 'Fantasy'],
    type: 'anime',
    banner: 'https://image.tmdb.org/t/p/original/rO3FUR2xDW2ELMgfwx41rIRJiXU.jpg',
    rating: 9.8,
    year: 2013,
  },
  {
    id: 'game-of-thrones',
    title: 'Game of Thrones',
    description: 'A world so rich and alive that it felt real.',
    quote: 'When you play the game of thrones, you win or you die.',
    genres: ['Action', 'Adventure', 'Drama', 'Fantasy'],
    type: 'series',
    banner: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
    rating: 9.0,
    year: 2011,
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredItems.length);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const currentItem = featuredItems[activeIndex];

  return (
    <section className="relative overflow-hidden bg-[var(--bg-primary)]" style={{ height: '60vh', minHeight: '400px' }}>
      <AnimatePresence mode="wait">
        {featuredItems.map((item, index) => (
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
                className="w-full h-full object-cover"
              />
              
              {/* Dark Gradient Overlay - Stronger for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/80 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
              
              {/* Content Overlay */}
              <div className="relative z-20 h-full flex items-center px-6 md:px-12 lg:px-24">
                <div className="max-w-2xl">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-3"
                  >
                    <span 
                      className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-widest backdrop-blur-sm border border-white/10"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      {item.type}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="font-bold text-[var(--text-primary)] mb-4 tracking-tight leading-[var(--line-height-tight)]"
                    style={{ 
                      fontSize: 'var(--font-size-display-md)',
                      fontFamily: 'var(--font-display)'
                    }}
                  >
                    {item.title}
                  </motion.h1>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-3 mb-4"
                  >
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={`${item.id}-star-${i}`} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <span className="text-xl font-bold text-[var(--text-primary)]">{item.rating}/10</span>
                    <span className="text-[var(--text-secondary)] text-sm mx-2">•</span>
                    <span className="text-[var(--text-secondary)] text-sm">{item.genres.join(' • ')}</span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-[var(--text-secondary)] mb-6 leading-[var(--line-height-relaxed)] max-w-xl font-normal"
                    style={{ 
                      fontSize: 'var(--font-size-body-md)',
                      fontFamily: 'var(--font-body)'
                    }}
                  >
                    {item.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-wrap gap-3"
                  >
                    <Button size="md" variant="primary" className="gap-2 text-sm px-6 py-2.5">
                      <Play className="w-4 h-4" />
                      View Details
                    </Button>
                    <Button size="md" variant="secondary" className="gap-2 text-sm px-6 py-2.5">
                      <Award className="w-4 h-4" />
                      Add to Favorites
                    </Button>
                  </motion.div>
                </div>
              </div>

              {/* Slide Indicators */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {featuredItems.map((_, idx) => (
                  <button
                    key={`indicator-${idx}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1 rounded-full transition-all ${
                      idx === activeIndex ? 'bg-white w-12' : 'bg-white/40 w-6'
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
