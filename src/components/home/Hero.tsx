'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star, Play, Award } from 'lucide-react';
import { useState, useEffect } from 'react';

const featuredItems = [
  {
    id: 'fight-club',
    title: 'Fight Club',
    description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club that evolves into much more.',
    type: 'movie',
    banner: 'https://image.tmdb.org/t/p/original/hZkgoQYus5vegHoetLkCJzb17zJ.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
    rating: 9.4,
    year: 1999,
    whyItMattered: 'A story that completely changed how I saw identity and modern life.',
    collections: ['Masterpieces', 'Mind-Blowing Stories'],
  },
  {
    id: 'attack-on-titan',
    title: 'Attack on Titan',
    description: 'After his hometown is destroyed and his mother is killed, young Eren Jaeger vows to cleanse the earth of the giant humanoid Titans.',
    type: 'anime',
    banner: 'https://image.tmdb.org/t/p/original/sv1xJUazXeYqALzczSZ3O6nkH75.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/rX1jZ8tIzSYDg5uRkZLk9kq8j9z.jpg',
    rating: 9.8,
    year: 2013,
    whyItMattered: 'One of the most ambitious stories I have ever experienced.',
    collections: ['Masterpieces', 'Peak Fiction'],
  },
  {
    id: 'game-of-thrones',
    title: 'Game of Thrones',
    description: 'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns.',
    type: 'series',
    banner: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
    poster: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
    rating: 9.0,
    year: 2011,
    whyItMattered: 'A world so rich that it felt real.',
    collections: ['Masterpieces', 'Epic Fantasy'],
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredItems.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const currentItem = featuredItems[activeIndex];

  return (
    <section className="relative h-screen overflow-hidden -mt-20 pointer-events-none">
      <AnimatePresence mode="wait">
        {featuredItems.map((item, index) => (
          activeIndex === index && (
            <motion.div
              key={item.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              className="absolute inset-0 pointer-events-none"
            >
              {/* Backdrop with Ken Burns Effect */}
              <motion.img
                src={item.banner}
                alt={item.title}
                initial={{ scale: 1 }}
                animate={{ scale: 1.1 }}
                transition={{ duration: 8, ease: "linear" }}
                className="w-full h-full object-cover pointer-events-none"
              />
              
              {/* Dark Cinematic Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60 pointer-events-none" />
              
              {/* Content */}
              <div className="relative z-10 h-full flex items-center px-4 md:px-12 lg:px-24 pt-20 pointer-events-auto">
                <div className="max-w-3xl">
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-4"
                  >
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium capitalize">
                      {item.type}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-5xl md:text-7xl font-bold text-white mb-4"
                  >
                    {item.title}
                  </motion.h1>

                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-2 mb-4"
                  >
                    <Star className="w-6 h-6 text-yellow-400 fill-current" />
                    <span className="text-3xl font-bold text-white">{item.rating}/10</span>
                    <span className="text-gray-400">• {item.year}</span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-xl md:text-2xl text-gray-300 mb-6 italic line-clamp-3"
                  >
                    "{item.whyItMattered}"
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-wrap gap-2 mb-8"
                  >
                    {item.collections.map((collection) => (
                      <span
                        key={collection}
                        className="px-3 py-1 rounded-full bg-white/10 text-gray-300 text-sm"
                      >
                        {collection}
                      </span>
                    ))}
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                    className="flex flex-wrap gap-4 pointer-events-auto"
                  >
                    <button className="px-8 py-4 bg-white text-black rounded-full font-semibold text-lg flex items-center gap-2 hover:bg-gray-200 transition-colors">
                      <Play className="w-5 h-5" />
                      View Details
                    </button>
                    <button className="px-8 py-4 bg-white/10 text-white rounded-full font-semibold text-lg flex items-center gap-2 hover:bg-white/20 transition-colors">
                      <Award className="w-5 h-5" />
                      Masterpiece Vault
                    </button>
                  </motion.div>
                </div>
              </div>

              {/* Slide Indicators */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-auto">
                {featuredItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      idx === activeIndex ? 'bg-white w-8' : 'bg-white/50'
                    }`}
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
