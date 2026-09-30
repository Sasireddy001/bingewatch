'use client';

import { useEffect, useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Hero from '@/components/home/Hero';
import MediaCard from '@/components/ui/MediaCard';
import { Award } from 'lucide-react';
import { CatalogLoading } from '@/components/CatalogLoading';
import { useSupabaseSync } from '@/hooks/useSupabaseSync';

export default function HomePage() {
  const { items, filterByType } = useMediaStore();
  const [isMounted, setIsMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Sync from Supabase in background (non-blocking)
  useSupabaseSync();

  if (!isMounted) {
    return <CatalogLoading />;
  }

  // Masterpieces: items in the Masterpieces collection
  const masterpieces = items.filter((item) => item.collections && item.collections.includes('Masterpieces'));
  
  // Recently Added: items sorted by createdAt date
  const recentlyAdded = [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  // Favorites: items explicitly marked as favorite
  const favorites = items.filter((item) => item.isFavorite);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Hero Section - Controlled Height */}
      <Hero />

      {/* Masterpieces Section */}
      {masterpieces.length > 0 && (
        <section style={{ padding: 'clamp(32px, 4vw, 64px) 16px', backgroundColor: '#0a0a0a', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
          <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginBottom: '32px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <Award style={{ width: '24px', height: '24px', color: '#a855f7' }} />
                <h2 
                  style={{ 
                    fontSize: 'clamp(24px, 3vw, 32px)',
                    fontWeight: 'bold',
                    color: '#fafafa',
                    fontFamily: 'Inter, sans-serif'
                  }}
                >
                  Masterpieces
                </h2>
              </div>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: 'clamp(14px, 1.6vw, 18px)',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                The highest-rated experiences in my collection ({masterpieces.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
            >
              {masterpieces
                .sort((a, b) => a.id.localeCompare(b.id))
                .map((item, index) => (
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
        <section style={{ padding: 'clamp(32px, 4vw, 64px) 16px', backgroundColor: '#171717', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
          <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginBottom: '32px' }}
            >
              <h2 
                style={{ 
                  fontSize: 'clamp(24px, 3vw, 32px)',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Recently Added
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: 'clamp(14px, 1.6vw, 18px)',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                The latest additions to my collection ({recentlyAdded.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
            >
              {recentlyAdded
                .slice(0, 6)
                .sort((a, b) => a.id.localeCompare(b.id))
                .map((item, index) => (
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
        <section style={{ padding: 'clamp(32px, 4vw, 64px) 16px', backgroundColor: '#0a0a0a', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
          <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginBottom: '32px' }}
            >
              <h2 
                style={{ 
                  fontSize: 'clamp(24px, 3vw, 32px)',
                  fontWeight: 'bold',
                  color: '#fafafa',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                Favorites
              </h2>
              <p 
                style={{ 
                  color: '#9ca3af',
                  fontSize: 'clamp(14px, 1.6vw, 18px)',
                  fontFamily: 'Inter, sans-serif'
                }}
              >
                My personal favorites ({favorites.length} items).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px', justifyContent: 'start', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
            >
              {favorites
                .slice(0, 6)
                .sort((a, b) => a.id.localeCompare(b.id))
                .map((item, index) => (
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
      <section style={{ padding: 'clamp(32px, 4vw, 64px) 16px', backgroundColor: '#0a0a0a', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
        <div style={{ maxWidth: '100%', margin: '0 auto', overflowX: 'hidden' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginBottom: '32px' }}
          >
            <h2 
              style={{ 
                fontSize: 'clamp(24px, 3vw, 32px)',
                fontWeight: 'bold',
                color: '#fafafa',
                fontFamily: 'Inter, sans-serif'
              }}
            >
              Browse by Category
            </h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
            {[
              { label: 'Movies', href: '/movies', count: filterByType('movie').length },
              { label: 'Anime', href: '/anime', count: filterByType('anime').length },
              { label: 'Series', href: '/series', count: filterByType('series').length },
              { label: 'Games', href: '/games', count: filterByType('game').length },
              { label: 'Music', href: '/music', count: filterByType('music').length },
            ].map((category) => (
              <Link key={category.href} href={category.href} style={{ textDecoration: 'none' }}>
                <motion.div
                  whileHover={{ y: -4 }}
                  style={{ 
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: '16px',
                    backgroundColor: '#171717',
                    border: '1px solid #262626',
                    padding: '24px',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#404040';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#262626';
                  }}
                >
                  <h3 
                    style={{ 
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: '#fafafa',
                      marginBottom: '8px',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  >
                    {category.label}
                  </h3>
                  <p 
                    style={{ 
                      color: '#9ca3af',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif'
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
