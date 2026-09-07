'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Clock, Film, Tv, Gamepad2, Calendar, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import Link from 'next/link';

export default function TimelinePage() {
  const { items } = useMediaStore();
  
  // Group items by year
  const itemsByYear = items.reduce((acc: any, item: any) => {
    const year = new Date(item.createdAt).getFullYear();
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(item);
    return acc;
  }, {} as Record<number, any[]>);

  const years = Object.keys(itemsByYear).sort((a, b) => parseInt(b) - parseInt(a));
  
  // If no timeline data, create narrative from showcase content
  const narrativeYears = years.length === 0 ? ['2026'] : years;
  const [selectedYear, setSelectedYear] = useState(narrativeYears[0] || new Date().getFullYear().toString());

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  const getYearPhase = (year: string) => {
    const y = parseInt(year);
    if (y <= 2018) return 'The Beginning';
    if (y === 2019) return 'Anime Phase';
    if (y === 2020) return 'Series Obsession';
    if (y === 2021) return 'Gaming Phase';
    if (y === 2022) return 'Exploration Era';
    if (y === 2023) return 'Golden Age';
    return 'Current Journey';
  };

  const getYearStats = (year: string) => {
    const yearItems = itemsByYear[year] || [];
    return {
      total: yearItems.length,
      movies: yearItems.filter((i: any) => i.type === 'movie').length,
      anime: yearItems.filter((i: any) => i.type === 'anime').length,
      series: yearItems.filter((i: any) => i.type === 'series').length,
      games: yearItems.filter((i: any) => i.type === 'game').length,
    };
  };

  const getNarrativeDescription = (year: string) => {
    if (year === '2026') {
      return 'The year it all began. My journey through entertainment started with these defining stories.';
    }
    return '';
  };

  return (
    <div className="min-h-screen bg-gradient-hero pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16 text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block mb-6"
          >
            <Clock className="w-16 h-16 text-purple-400" />
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4">My Entertainment Journey</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            A timeline of my exploration through stories, worlds, and experiences.
          </p>
        </motion.div>

        {narrativeYears.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="glass-card rounded-3xl p-16 max-w-2xl mx-auto">
              <Clock className="w-20 h-20 text-gray-600 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-white mb-4">Your story starts today.</h2>
              <p className="text-gray-400 mb-8">
                Every great archive begins with a single story.
              </p>
              <Link
                href="/admin"
                className="btn-primary rounded-full px-8 py-4 inline-flex items-center gap-2"
              >
                Add Your First Entry
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Year Selector */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap justify-center gap-3 mb-12"
            >
              {narrativeYears.map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all ${
                    selectedYear === year
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                      : 'bg-white/10 text-gray-400 hover:bg-white/20'
                  }`}
                >
                  {year}
                </button>
              ))}
            </motion.div>

            {/* Selected Year Overview */}
            {selectedYear && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-card rounded-3xl p-8 mb-12"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-4xl font-bold text-white mb-2">{selectedYear}</h2>
                    <p className="text-xl text-purple-400">{getYearPhase(selectedYear)}</p>
                    {getNarrativeDescription(selectedYear) && (
                      <p className="text-gray-400 mt-2">{getNarrativeDescription(selectedYear)}</p>
                    )}
                  </div>
                  <Calendar className="w-12 h-12 text-purple-400" />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-white mb-1">{getYearStats(selectedYear).total}</p>
                    <p className="text-gray-400 text-sm">Total</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-white mb-1">{getYearStats(selectedYear).movies}</p>
                    <p className="text-gray-400 text-sm">Movies</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-white mb-1">{getYearStats(selectedYear).anime}</p>
                    <p className="text-gray-400 text-sm">Anime</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <p className="text-3xl font-bold text-white mb-1">{getYearStats(selectedYear).games}</p>
                    <p className="text-gray-400 text-sm">Games</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Timeline */}
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-500 to-pink-500 hidden md:block" />

              {narrativeYears.map((year, yearIndex) => (
                <motion.div
                  key={year}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + yearIndex * 0.1 }}
                  className="mb-16"
                >
                  <div className="flex items-start gap-8">
                    {/* Year Marker */}
                    <div className="hidden md:flex flex-col items-center gap-2">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <span className="text-white font-bold">{year}</span>
                      </div>
                      <div className="text-sm text-gray-400 text-center">
                        {getYearPhase(year)}
                      </div>
                    </div>

                    {/* Year Content */}
                    <div className="flex-1">
                      <div className="md:hidden mb-4">
                        <h3 className="text-3xl font-bold text-white mb-1">{year}</h3>
                        <p className="text-purple-400">{getYearPhase(year)}</p>
                      </div>

                      <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
                      >
                        {(itemsByYear[year] || items.slice(0, 4)).map((item: any) => (
                          <motion.div
                            key={item.id}
                            variants={itemVariants}
                            className="group"
                          >
                            <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-gradient-to-br from-gray-800 to-gray-900 glass-card cursor-pointer">
                              {item.poster ? (
                                <img
                                  src={item.poster}
                                  alt={item.title}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Film className="w-8 h-8 text-gray-600" />
                                </div>
                              )}
                              
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                              
                              {item.personalRating && (
                                <div className="absolute top-2 right-2 bg-yellow-500/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-black">
                                  ⭐ {item.personalRating}
                                </div>
                              )}
                              
                              <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform">
                                <h4 className="text-white text-sm font-medium line-clamp-2">{item.title}</h4>
                                <p className="text-gray-400 text-xs capitalize">{item.type}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
