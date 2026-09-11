'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star, Play, Award, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import Button from '@/components/ui/Button';
import Link from 'next/link';

export default function Hero() {
  const { items, toggleFavorite } = useMediaStore();
  const [activeIndex, setActiveIndex] = useState(0);

  // Use actual items from store, filter for high-rated items (exclude music and games)
  const featuredItems = items
    .filter(item => item.type !== 'music' && item.type !== 'game' && item.personalRating && item.personalRating >= 9)
    .sort((a, b) => (b.personalRating || 0) - (a.personalRating || 0))
    .slice(0, 4);

  useEffect(() => {
    if (featuredItems.length > 1) {
      const interval = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % featuredItems.length);
      }, 12000);
      return () => clearInterval(interval);
    }
  }, [featuredItems.length]);

  if (featuredItems.length === 0) {
    return null;
  }

  const currentItem = featuredItems[activeIndex];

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

  const handleFavorite = () => {
    toggleFavorite(currentItem.id);
  };

  return (
    <section style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#0a0a0a', height: 'clamp(55vh, 70vh, 75vh)', minHeight: '450px' }}>
      <AnimatePresence mode="wait">
        {featuredItems.map((item, index) => (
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
              
              {/* Content Overlay - Fixed to bottom-left */}
              <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', alignItems: 'flex-end', padding: 'clamp(16px, 2vw, 64px) clamp(24px, 3vw, 64px)' }}>
                <div style={{ maxWidth: 'clamp(300px, 50vw, 600px)', width: '100%' }}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{ marginBottom: '8px' }}
                  >
                    <span 
                      style={{
                        padding: '6px 12px',
                        borderRadius: '9999px',
                        backgroundColor: 'rgba(229, 9, 20, 0.9)',
                        color: '#ffffff',
                        fontSize: 'clamp(10px, 1.1vw, 12px)',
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
                      fontSize: 'clamp(1.4rem, 4.5vw, 3.5rem)',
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
                    <span style={{ fontSize: 'clamp(12px, 1.4vw, 18px)', fontWeight: '700', color: '#ffffff', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>{item.personalRating}/10</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '13px', margin: '0 6px' }}>•</span>
                    <span style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: 'clamp(10px, 1.2vw, 14px)', textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)' }}>
                      {item.genres && item.genres.length > 0 ? item.genres.slice(0, 3).join(' • ') : 'Drama'}
                    </span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                      color: '#e5e5e5',
                      marginBottom: '16px',
                      lineHeight: 1.4,
                      fontWeight: '400',
                      fontSize: 'clamp(11px, 1.2vw, 15px)',
                      fontFamily: 'Inter, sans-serif',
                      textShadow: '0 1px 4px rgba(0, 0, 0, 0.5)'
                    }}
                  >
                    {item.whyItMattered || item.description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                  >
                    <Link href={`/${getTypePath(item.type)}/${item.id}`} style={{ textDecoration: 'none' }}>
                      <Button size="md" variant="primary" style={{ gap: '8px', fontSize: '13px', padding: '8px 20px' }}>
                        <Play style={{ width: '16px', height: '16px' }} />
                        Explore
                      </Button>
                    </Link>
                    <button
                      onClick={handleFavorite}
                      style={{
                        padding: '8px 20px',
                        borderRadius: '8px',
                        background: item.isFavorite ? 'rgba(236, 72, 153, 0.9)' : 'rgba(255, 255, 255, 0.1)',
                        border: item.isFavorite ? '1px solid rgba(236, 72, 153, 0.3)' : '1px solid rgba(255, 255, 255, 0.2)',
                        color: '#ffffff',
                        fontWeight: '600',
                        fontSize: '13px',
                        fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = item.isFavorite ? 'rgba(236, 72, 153, 1)' : 'rgba(255, 255, 255, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = item.isFavorite ? 'rgba(236, 72, 153, 0.9)' : 'rgba(255, 255, 255, 0.1)';
                      }}
                    >
                      <Heart style={{ width: '16px', height: '16px', fill: item.isFavorite ? 'currentColor' : 'none' }} />
                      {item.isFavorite ? 'Favorited' : 'Favorite'}
                    </button>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )
        ))}
      </AnimatePresence>
    </section>
  );
}
