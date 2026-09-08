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
    description: 'The goddess of sadness - Lana Del Rey. She is my everything, a human emotion I can\'t explain in words. Her music transcends time and space, touching the deepest parts of the soul.',
    type: 'music' as const,
    genres: ['Alternative', 'Indie', 'Pop'],
    poster: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Lana_Del_Rey_-_The_Weeknd_-_After_Hours_Tour_-_2019_%28cropped%29.jpg/440px-Lana_Del_Rey_-_The_Weeknd_-_After_Hours_Tour_-_2019_%28cropped%29.jpg',
    banner: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Lana_Del_Rey_2013.jpg/1200px-Lana_Del_Rey_2013.jpg',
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
    whyItMattered: 'The goddess of sadness - Lana Del Rey. She is my everything, a human emotion I can\'t explain in words.'
  };

  // Use actual items from store, limit to top rated, plus Lana Del Rey
  const featuredItems = items
    .filter(item => item.personalRating && item.personalRating >= 9)
    .sort((a, b) => (b.personalRating || 0) - (a.personalRating || 0))
    .slice(0, 2);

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
    <section style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#0a0a0a', height: '60vh', minHeight: '400px' }}>
      <AnimatePresence mode="wait">
        {allFeaturedItems.map((item, index) => (
          activeIndex === index && (() => {
            const currentItem = item;
            return (
            <motion.div
              key={`${item.id}-${index}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              style={{ position: 'absolute', inset: 0 }}
            >
              {/* Backdrop Image */}
              <motion.img
                key={`img-${item.id}-${index}`}
                src={item.banner}
                alt={item.title}
                initial={{ scale: 1 }}
                animate={{ scale: 1.05 }}
                transition={{ duration: 12, ease: "linear" }}
                style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}
              />
              
              {/* Dark Gradient Overlay - Netflix Style */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.6) 40%, transparent 100%)', zIndex: 2 }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%)', zIndex: 2 }} />
              
              {/* Content Overlay - Netflix Style */}
              <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'flex-end', padding: 'clamp(24px, 3vw, 96px) clamp(24px, 3vw, 48px)' }}>
                <div style={{ maxWidth: '42rem', width: '100%' }}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{ marginBottom: '12px' }}
                  >
                    <span 
                      style={{
                        padding: '6px 12px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(229, 9, 20, 0.9)',
                        color: '#ffffff',
                        fontSize: 'clamp(11px, 1.2vw, 12px)',
                        fontWeight: '700',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        fontFamily: 'Inter, sans-serif',
                        display: 'inline-block'
                      }}
                    >
                      {currentItem.type}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                      fontWeight: '800',
                      color: '#ffffff',
                      marginBottom: '16px',
                      letterSpacing: '-0.02em',
                      lineHeight: 1.1,
                      fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                      fontFamily: 'Inter, sans-serif',
                      textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)'
                    }}
                  >
                    {currentItem.title}
                  </motion.h1>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={`${currentItem.id}-star-${i}`} style={{ width: '16px', height: '16px', color: '#fbbf24', fill: '#fbbf24' }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 'clamp(16px, 1.8vw, 20px)', fontWeight: '700', color: '#ffffff', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>{currentItem.personalRating}/10</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px', margin: '0 8px' }}>•</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 'clamp(13px, 1.4vw, 16px)', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>
                      {currentItem.genres ? currentItem.genres.join(' • ') : 'Alternative • Indie • Pop'}
                    </span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                      color: '#e5e5e5',
                      marginBottom: '24px',
                      lineHeight: 1.6,
                      maxWidth: '28rem',
                      fontWeight: '400',
                      fontSize: 'clamp(13px, 1.4vw, 16px)',
                      fontFamily: 'Inter, sans-serif',
                      textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)'
                    }}
                  >
                    {currentItem.whyItMattered || currentItem.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}
                  >
                    {currentItem.id === 'lana-del-rey-featured' ? (
                      <Link href="/music" style={{ textDecoration: 'none' }}>
                        <Button size="md" variant="primary" style={{ gap: '8px', fontSize: '14px', padding: '10px 24px' }}>
                          <Play style={{ width: '16px', height: '16px' }} />
                          Explore Music
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/${getTypePath(currentItem.type)}/${currentItem.id}`} style={{ textDecoration: 'none' }}>
                        <Button size="md" variant="primary" style={{ gap: '8px', fontSize: '14px', padding: '10px 24px' }}>
                          <Play style={{ width: '16px', height: '16px' }} />
                          Explore
                        </Button>
                      </Link>
                    )}
                    <Button size="md" variant="secondary" style={{ gap: '8px', fontSize: '14px', padding: '10px 24px' }}>
                      <Award style={{ width: '16px', height: '16px' }} />
                      Save
                    </Button>
                  </motion.div>
                </div>
              </div>

              {/* Slide Indicators */}
              <div style={{ position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', zIndex: 10 }}>
                {allFeaturedItems.map((_, idx) => (
                  <button
                    key={`indicator-${idx}`}
                    onClick={() => setActiveIndex(idx)}
                    style={{
                      height: '4px',
                      borderRadius: '9999px',
                      transition: 'all 0.3s',
                      backgroundColor: idx === activeIndex ? '#ffffff' : 'rgba(255, 255, 255, 0.4)',
                      width: idx === activeIndex ? '48px' : '24px',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </motion.div>
          );
          })()}
        ))}
      </AnimatePresence>
    </section>
  );
}
