'use client';

import { useMediaStore } from '@/store/mediaStore';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Star, Heart, Calendar, Clock, Play, Film, Award, TrendingUp, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import MediaCard from '@/components/ui/MediaCard';
import Button from '@/components/ui/Button';

export default function MovieDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { items, updateItem } = useMediaStore();
  
  if (!id) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center">
          <Film className="w-20 h-20 text-[var(--text-tertiary)] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Invalid ID</h2>
          <Link href="/movies" className="text-[var(--color-primary-500)] hover:underline mt-4 inline-block">
            Back to Movies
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
          <Film className="w-20 h-20 text-[var(--text-tertiary)] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Movie not found</h2>
          <p className="text-[var(--text-secondary)]">This movie doesn't exist in your archive.</p>
          <Link href="/movies" className="text-[var(--color-primary-500)] hover:underline mt-4 inline-block">
            Back to Movies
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
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      {/* Hero Banner - Controlled Height */}
      <div className="relative overflow-hidden" style={{ height: '50vh', minHeight: '400px' }}>
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--color-primary-500)]/20 to-[var(--color-accent-500)]/20" />
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row gap-8 items-end"
            >
              {/* Poster */}
              <div className="flex-shrink-0">
                <div className="w-40 md:w-56 aspect-[2/3] rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-primary)] shadow-xl">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Film className="w-12 h-12 text-[var(--text-tertiary)]" />
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span 
                      className="px-3 py-1 rounded-full bg-[var(--color-primary-500)]/20 text-[var(--color-primary-400)] text-xs font-semibold uppercase tracking-wider"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      Movie
                    </span>
                    {item.releaseYear && (
                      <span className="text-[var(--text-tertiary)] text-sm">{item.releaseYear}</span>
                    )}
                  </div>

                  <h1 
                    className="font-bold text-[var(--text-primary)] mb-4"
                    style={{ 
                      fontSize: 'var(--font-size-display-md)',
                      fontFamily: 'var(--font-display)',
                      lineHeight: 'var(--line-height-tight)'
                    }}
                  >
                    {item.title}
                  </h1>

                  {item.description && (
                    <p 
                      className="text-[var(--text-secondary)] mb-6 line-clamp-3"
                      style={{ 
                        fontSize: 'var(--font-size-body-lg)',
                        fontFamily: 'var(--font-body)',
                        lineHeight: 'var(--line-height-relaxed)'
                      }}
                    >
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 mb-6">
                    {item.personalRating && (
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-400 fill-current" />
                        <span className="text-[var(--text-primary)] font-semibold">{item.personalRating}/10</span>
                      </div>
                    )}
                    {item.runtime && (
                      <div className="flex items-center gap-2 text-[var(--text-tertiary)]">
                        <Clock className="w-5 h-5" />
                        <span style={{ fontFamily: 'var(--font-body)' }}>{item.runtime} min</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button size="md" variant="primary" className="gap-2">
                      <Play className="w-4 h-4" />
                      Watch
                    </Button>
                    <button
                      onClick={toggleFavorite}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        isFavorite
                          ? 'bg-[var(--color-accent-500)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Review */}
            {item.whyItMattered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 
                  className="font-bold text-[var(--text-primary)] mb-4 flex items-center gap-2"
                  style={{ 
                    fontSize: 'var(--font-size-heading-lg)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  <Star className="w-5 h-5 text-[var(--color-primary-500)]" />
                  Why It Mattered
                </h3>
                <p 
                  className="text-[var(--text-secondary)] leading-[var(--line-height-relaxed)]"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {item.whyItMattered}
                </p>
              </motion.div>
            )}

            {/* Genres */}
            {item.genres && item.genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 
                  className="font-bold text-[var(--text-primary)] mb-4"
                  style={{ 
                    fontSize: 'var(--font-size-heading-lg)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  Genres
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-4 py-2 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-sm"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Collections */}
            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 
                  className="font-bold text-[var(--text-primary)] mb-4"
                  style={{ 
                    fontSize: 'var(--font-size-heading-lg)',
                    fontFamily: 'var(--font-heading)'
                  }}
                >
                  Collections
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(item.collections) ? item.collections.map((collection) => (
                    <span
                      key={collection}
                      className="px-4 py-2 rounded-full bg-[var(--color-accent-500)]/20 text-[var(--color-accent-400)] text-sm"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      {collection}
                    </span>
                  )) : null}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Statistics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-8"
            >
              <div className="mb-6 pb-6 border-b border-[var(--border-primary)]">
                <h1 
                  className="font-black text-[var(--text-primary)] mb-3 text-3xl"
                  style={{ 
                    fontFamily: 'var(--font-display)',
                    lineHeight: '1.2'
                  }}
                >
                  {item.title}
                </h1>
                <div className="flex items-center gap-3">
                  <span 
                    className="px-4 py-1.5 rounded-full bg-[var(--color-primary-500)]/20 text-[var(--color-primary-400)] text-sm font-semibold uppercase tracking-wider"
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    Movie
                  </span>
                  {item.releaseYear && (
                    <span className="text-[var(--text-tertiary)] text-sm font-medium">{item.releaseYear}</span>
                  )}
                </div>
              </div>
              
              <h3 
                className="font-bold text-[var(--text-primary)] mb-6 text-xl flex items-center gap-3"
                style={{ 
                  fontFamily: 'var(--font-display)'
                }}
              >
                <TrendingUp className="w-5 h-5 text-[var(--color-primary-500)]" />
                Details
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-[var(--border-primary)]/50">
                  <span className="text-[var(--text-tertiary)] font-medium">Status</span>
                  <span className="text-[var(--text-primary)] font-semibold capitalize" style={{ fontFamily: 'var(--font-body)' }}>{item.status}</span>
                </div>
                {item.releaseYear && (
                  <div className="flex justify-between items-center py-2 border-b border-[var(--border-primary)]/50">
                    <span className="text-[var(--text-tertiary)] font-medium">Release Year</span>
                    <span className="text-[var(--text-primary)] font-semibold" style={{ fontFamily: 'var(--font-body)' }}>{item.releaseYear}</span>
                  </div>
                )}
                {item.runtime && (
                  <div className="flex justify-between items-center py-2 border-b border-[var(--border-primary)]/50">
                    <span className="text-[var(--text-tertiary)] font-medium">Runtime</span>
                    <span className="text-[var(--text-primary)] font-semibold" style={{ fontFamily: 'var(--font-body)' }}>{item.runtime} min</span>
                  </div>
                )}
                {item.language && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-[var(--text-tertiary)] font-medium">Language</span>
                    <span className="text-[var(--text-primary)] font-semibold" style={{ fontFamily: 'var(--font-body)' }}>{item.language}</span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Back Button */}
            <Link
              href="/movies"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#9ca3af', textDecoration: 'none', transition: 'color 0.2s', fontFamily: 'Inter, sans-serif', marginTop: '32px' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#fafafa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              <ArrowLeft style={{ width: '16px', height: '16px' }} />
              Back to Movies
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
