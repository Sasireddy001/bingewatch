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
    <section style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#0a0a0a', height: '65vh', minHeight: '450px' }}>
      <AnimatePresence mode="wait">
        {allFeaturedItems.map((item, index) => (
          activeIndex === index && (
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
              <div style={{ position: 'relative', zIndex: 10, height: '100%', display: 'flex', alignItems: 'flex-end', padding: 'clamp(16px, 3vw, 48px)', justifyContent: 'flex-start' }}>
                <div style={{ maxWidth: '100%', width: '100%' }}>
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
                      {item.type}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                      fontWeight: '800',
                      color: '#ffffff',
                      marginBottom: '8px',
                      letterSpacing: '-0.02em',
                      lineHeight: 1.1,
                      fontSize: 'clamp(1.5rem, 5vw, 4rem)',
                      fontFamily: 'Inter, sans-serif',
                      textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)'
                    }}
                  >
                    {item.title}
                  </motion.h1>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={`${item.id}-star-${i}`} style={{ width: '14px', height: '14px', color: '#fbbf24', fill: '#fbbf24' }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 'clamp(13px, 1.5vw, 20px)', fontWeight: '700', color: '#ffffff', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>{item.personalRating}/10</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '13px', margin: '0 6px' }}>•</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 'clamp(11px, 1.3vw, 16px)', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>
                      {item.genres ? item.genres.join(' • ') : 'Alternative • Indie • Pop'}
                    </span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="desktop-description"
                    style={{
                      color: '#e5e5e5',
                      marginBottom: '12px',
                      lineHeight: 1.4,
                      maxWidth: '100%',
                      fontWeight: '400',
                      fontSize: 'clamp(11px, 1.3vw, 15px)',
                      fontFamily: 'Inter, sans-serif',
                      textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {item.whyItMattered || item.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}
                  >
                    {item.id === 'lana-del-rey-featured' ? (
                      <Link href="/music" style={{ textDecoration: 'none' }}>
                        <Button size="md" variant="primary" style={{ gap: '8px', fontSize: '14px', padding: '10px 24px' }}>
                          <Play style={{ width: '16px', height: '16px' }} />
                          Explore Music
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/${getTypePath(item.type)}/${item.id}`} style={{ textDecoration: 'none' }}>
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
          )
        ))}
      </AnimatePresence>
    </section>
  );
}
