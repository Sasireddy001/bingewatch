'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Play, Tv, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function SeriesDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { items, updateItem } = useMediaStore();
  
  if (!id) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <Tv className="w-20 h-20 text-[var(--text-tertiary)] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Invalid ID</h2>
          <Link href="/series" className="text-[var(--color-primary-500)] hover:underline mt-4 inline-block">
            Back to Series
          </Link>
        </div>
      </div>
    );
  }

  const item = items?.find((i: any) => i?.id === id);

  const [isFavorite, setIsFavorite] = useState(item?.isFavorite || false);

  if (!item) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <Tv className="w-20 h-20 text-[var(--text-tertiary)] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Series not found</h2>
          <p className="text-[var(--text-secondary)]">This series doesn't exist in your archive.</p>
          <Link href="/series" className="text-[var(--color-primary-500)] hover:underline mt-4 inline-block">
            Back to Series
          </Link>
        </div>
      </div>
    );
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    updateItem(item.id, { isFavorite: !isFavorite });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Hero Section */}
      <div className="relative overflow-hidden" style={{ height: '60vh', minHeight: '500px' }}>
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--color-primary-500)]/20 to-[var(--color-accent-500)]/20" />
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row gap-8 items-end"
            >
              <div className="flex-shrink-0">
                <div className="w-48 md:w-64 aspect-[2/3] rounded-2xl overflow-hidden bg-[var(--bg-secondary)] border-2 border-[var(--border-primary)] shadow-2xl">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Tv className="w-16 h-16 text-[var(--text-tertiary)]" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 pb-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span 
                      className="px-4 py-2 rounded-full bg-[var(--color-primary-500)] text-white text-sm font-bold uppercase tracking-wider"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      Series
                    </span>
                    {item.releaseYear && (
                      <span className="text-[var(--text-primary)] text-lg font-semibold">{item.releaseYear}</span>
                    )}
                    {item.status && (
                      <span className="px-3 py-1 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-sm font-medium">
                        {item.status}
                      </span>
                    )}
                  </div>

                  <h1 
                    className="font-black text-[var(--text-primary)] mb-4"
                    style={{ 
                      fontSize: 'clamp(2rem, 5vw, 4rem)',
                      fontFamily: 'var(--font-display)',
                      lineHeight: '1.1',
                      letterSpacing: '-0.02em'
                    }}
                  >
                    {item.title}
                  </h1>

                  {item.genres && item.genres.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {item.genres.map((genre) => (
                        <span
                          key={genre}
                          className="px-3 py-1 rounded-lg bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)] text-sm font-medium"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.personalRating && (
                    <div className="flex items-center gap-2 mb-6">
                      <Star className="w-6 h-6 text-yellow-400 fill-current" />
                      <span className="text-[var(--text-primary)] text-2xl font-bold">{item.personalRating}</span>
                      <span className="text-[var(--text-tertiary)]">/10</span>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button size="lg" variant="primary" className="gap-2 px-8 py-4 text-lg">
                      <Play className="w-5 h-5" />
                      Watch Now
                    </Button>
                    <button
                      onClick={toggleFavorite}
                      className={`px-6 py-4 rounded-xl font-bold transition-all ${
                        isFavorite
                          ? 'bg-[var(--color-accent-500)] text-white'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                      }`}
                    >
                      <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            {item.description && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8"
              >
                <h2 
                  className="font-bold text-[var(--text-primary)] mb-4 text-2xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  About
                </h2>
                <p 
                  className="text-[var(--text-secondary)] leading-relaxed text-lg"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {item.description}
                </p>
              </motion.div>
            )}

            {/* Why It Mattered */}
            {item.whyItMattered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-[var(--color-primary-500)]/10 to-[var(--color-accent-500)]/10 border border-[var(--border-primary)] rounded-2xl p-8"
              >
                <h2 
                  className="font-bold text-[var(--text-primary)] mb-4 text-2xl flex items-center gap-3"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Star className="w-6 h-6 text-[var(--color-primary-500)]" />
                  Why It Mattered
                </h2>
                <p 
                  className="text-[var(--text-secondary)] leading-relaxed text-lg"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {item.whyItMattered}
                </p>
              </motion.div>
            )}

            {/* Personal Review */}
            {item.personalReview && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8"
              >
                <h2 
                  className="font-bold text-[var(--text-primary)] mb-4 text-2xl flex items-center gap-3"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Award className="w-6 h-6 text-[var(--color-accent-500)]" />
                  Personal Review
                </h2>
                <p 
                  className="text-[var(--text-secondary)] leading-relaxed text-lg italic"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  "{item.personalReview}"
                </p>
              </motion.div>
            )}

            {/* Collections */}
            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8"
              >
                <h2 
                  className="font-bold text-[var(--text-primary)] mb-4 text-2xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Collections
                </h2>
                <div className="flex flex-wrap gap-3">
                  {Array.isArray(item.collections) ? item.collections.map((collection) => (
                    <span
                      key={collection}
                      className="px-5 py-2.5 rounded-xl bg-[var(--color-accent-500)]/20 text-[var(--color-accent-400)] text-base font-semibold"
                    >
                      {collection}
                    </span>
                  )) : null}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Info Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8 sticky top-8"
            >
              <h1 
                className="font-black text-[var(--text-primary)] mb-6 text-3xl"
                style={{ 
                  fontFamily: 'var(--font-display)',
                  lineHeight: '1.2'
                }}
              >
                {item.title}
              </h1>
              
              <h2 
                className="font-bold text-[var(--text-primary)] mb-6 text-xl flex items-center gap-3"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <TrendingUp className="w-5 h-5 text-[var(--color-primary-500)]" />
                Series Info
              </h2>
              
              <div className="space-y-5">
                {item.status && (
                  <div className="flex justify-between items-center py-3 border-b border-[var(--border-primary)]/30">
                    <span className="text-[var(--text-tertiary)] font-semibold uppercase text-sm tracking-wider">Status</span>
                    <span className="text-[var(--text-primary)] font-bold text-lg capitalize">{item.status}</span>
                  </div>
                )}
                
                {item.releaseYear && (
                  <div className="flex justify-between items-center py-3 border-b border-[var(--border-primary)]/30">
                    <span className="text-[var(--text-tertiary)] font-semibold uppercase text-sm tracking-wider">Released</span>
                    <span className="text-[var(--text-primary)] font-bold text-lg">{item.releaseYear}</span>
                  </div>
                )}
                
                {item.providerMetadata?.seasons && (
                  <div className="flex justify-between items-center py-3 border-b border-[var(--border-primary)]/30">
                    <span className="text-[var(--text-tertiary)] font-semibold uppercase text-sm tracking-wider">Seasons</span>
                    <span className="text-[var(--text-primary)] font-bold text-lg">{item.providerMetadata.seasons}</span>
                  </div>
                )}
                
                {item.providerMetadata?.episodes && (
                  <div className="flex justify-between items-center py-3 border-b border-[var(--border-primary)]/30">
                    <span className="text-[var(--text-tertiary)] font-semibold uppercase text-sm tracking-wider">Episodes</span>
                    <span className="text-[var(--text-primary)] font-bold text-lg">{item.providerMetadata.episodes}</span>
                  </div>
                )}
                
                {item.language && (
                  <div className="flex justify-between items-center py-3 border-b border-[var(--border-primary)]/30">
                    <span className="text-[var(--text-tertiary)] font-semibold uppercase text-sm tracking-wider">Language</span>
                    <span className="text-[var(--text-primary)] font-bold text-lg">{item.language}</span>
                  </div>
                )}
              </div>

              <Link
                href="/series"
                className="mt-8 flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors font-semibold"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Series
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
