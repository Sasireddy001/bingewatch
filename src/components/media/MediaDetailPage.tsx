'use client';

import { motion } from 'framer-motion';
import { Star, Heart, Calendar, Clock, Play, Film, Tv, TrendingUp, ArrowLeft, Award } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import { MediaItem, MediaType } from '@/types/media';

interface MediaDetailPageProps {
  item: MediaItem;
  mediaType: MediaType;
  onToggleFavorite: () => void;
  isFavorite: boolean;
  backLink: string;
  backLabel: string;
}

export default function MediaDetailPage({
  item,
  mediaType,
  onToggleFavorite,
  isFavorite,
  backLink,
  backLabel,
}: MediaDetailPageProps) {
  const getMediaIcon = () => {
    switch (mediaType) {
      case 'movie':
        return <Film className="w-20 h-20 text-[var(--text-tertiary)]" />;
      case 'anime':
      case 'series':
        return <Tv className="w-20 h-20 text-[var(--text-tertiary)]" />;
      default:
        return <Film className="w-20 h-20 text-[var(--text-tertiary)]" />;
    }
  };

  const getMediaLabel = () => {
    switch (mediaType) {
      case 'movie':
        return 'Movie';
      case 'anime':
        return 'Anime';
      case 'series':
        return 'Series';
      default:
        return 'Media';
    }
  };

  const getMediaSpecificMetadata = () => {
    const metadata: Array<{ label: string; value: string | number | undefined }> = [];

    // Common fields
    if (item.status) {
      metadata.push({ label: 'Status', value: item.status });
    }
    if (item.releaseYear) {
      metadata.push({ label: 'Release Year', value: item.releaseYear });
    }
    if (item.runtime) {
      metadata.push({ label: 'Runtime', value: `${item.runtime} min` });
    }
    if (item.language) {
      metadata.push({ label: 'Language', value: item.language });
    }

    // Anime-specific
    if (mediaType === 'anime' && item.providerMetadata) {
      if (item.providerMetadata.episodes) {
        metadata.push({ label: 'Episodes', value: item.providerMetadata.episodes });
      }
      if (item.providerMetadata.format) {
        metadata.push({ label: 'Format', value: item.providerMetadata.format });
      }
      if (item.providerMetadata.studios && item.providerMetadata.studios.length > 0) {
        metadata.push({ label: 'Studios', value: item.providerMetadata.studios.join(', ') });
      }
    }

    // Series-specific
    if (mediaType === 'series' && item.providerMetadata) {
      if (item.providerMetadata.seasons) {
        metadata.push({ label: 'Seasons', value: item.providerMetadata.seasons });
      }
      if (item.providerMetadata.episodes) {
        metadata.push({ label: 'Episodes', value: item.providerMetadata.episodes });
      }
    }

    return metadata;
  };

  const metadata = getMediaSpecificMetadata();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] pb-12">
      {/* Cinematic Hero */}
      <div className="relative overflow-hidden" style={{ height: 'clamp(50vh, 70vh, 85vh)', minHeight: '400px' }}>
        {item.banner ? (
          <img
            src={item.banner}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[var(--color-primary-500)]/20 to-[var(--color-accent-500)]/20" />
        )}
        
        {/* Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        
        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col md:flex-row gap-6 md:gap-8 items-end"
            >
              {/* Poster */}
              <div className="flex-shrink-0">
                <div className="w-32 md:w-48 lg:w-56 aspect-[2/3] rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-primary)] shadow-2xl">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {getMediaIcon()}
                    </div>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 pb-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  {/* Type Badge */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-[var(--color-primary-500)]/20 text-[var(--color-primary-400)] text-xs font-semibold uppercase tracking-wider">
                      {getMediaLabel()}
                    </span>
                    {item.releaseYear && (
                      <span className="text-[var(--text-tertiary)] text-sm">{item.releaseYear}</span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="font-bold text-[var(--text-primary)]" style={{ 
                    fontSize: 'clamp(24px, 4vw, 48px)',
                    fontFamily: 'var(--font-display)',
                    lineHeight: '1.1'
                  }}>
                    {item.title}
                  </h1>

                  {/* Metadata Row */}
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    {item.personalRating && (
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-[var(--text-primary)] font-semibold">{item.personalRating}/10</span>
                      </div>
                    )}
                    {item.runtime && (
                      <div className="flex items-center gap-1.5 text-[var(--text-tertiary)]">
                        <Clock className="w-4 h-4" />
                        <span>{item.runtime} min</span>
                      </div>
                    )}
                    {item.genres && item.genres.length > 0 && (
                      <div className="flex items-center gap-1.5 text-[var(--text-tertiary)]">
                        <span>{item.genres.slice(0, 3).join(' • ')}</span>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p className="text-[var(--text-secondary)] line-clamp-3 md:line-clamp-4" style={{ 
                      fontSize: 'clamp(14px, 1.5vw, 16px)',
                      lineHeight: '1.6',
                      maxWidth: 'clamp(100%, 550px, 750px)'
                    }}>
                      {item.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    <Button size="md" variant="primary" className="gap-2">
                      <Play className="w-4 h-4" />
                      Watch
                    </Button>
                    <button
                      onClick={onToggleFavorite}
                      className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                        isFavorite
                          ? 'bg-[var(--color-accent-500)] text-[var(--text-primary)]'
                          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                      {isFavorite ? 'Favorited' : 'Favorite'}
                    </button>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Content Information Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Overview */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
            >
              <h3 className="font-bold text-[var(--text-primary)] mb-4 text-xl" style={{ fontFamily: 'var(--font-heading)' }}>
                Overview
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed" style={{ lineHeight: '1.8' }}>
                {item.description}
              </p>
            </motion.div>

            {/* Genres */}
            {item.genres && item.genres.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 className="font-bold text-[var(--text-primary)] mb-4 text-xl" style={{ fontFamily: 'var(--font-heading)' }}>
                  Genres
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-4 py-2 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-sm hover:bg-[var(--bg-elevated)]/80 transition-colors"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Why It Mattered */}
            {item.whyItMattered && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 className="font-bold text-[var(--text-primary)] mb-4 text-xl flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                  <Star className="w-5 h-5 text-[var(--color-primary-500)]" />
                  Why It Mattered
                </h3>
                <p className="text-[var(--text-secondary)] leading-relaxed" style={{ lineHeight: '1.8' }}>
                  {item.whyItMattered}
                </p>
              </motion.div>
            )}

            {/* Collections */}
            {item.collections && item.collections.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-6"
              >
                <h3 className="font-bold text-[var(--text-primary)] mb-4 text-xl" style={{ fontFamily: 'var(--font-heading)' }}>
                  Collections
                </h3>
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(item.collections) ? item.collections.map((collection) => (
                    <span
                      key={collection}
                      className="px-4 py-2 rounded-full bg-[var(--color-accent-500)]/20 text-[var(--color-accent-400)] text-sm"
                    >
                      {collection}
                    </span>
                  )) : null}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            {/* Details Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl p-6"
            >
              <div className="mb-6 pb-6 border-b border-[var(--border-primary)]">
                <h1 className="font-black text-[var(--text-primary)] mb-3" style={{ 
                  fontSize: 'clamp(20px, 3vw, 32px)',
                  fontFamily: 'var(--font-display)',
                  lineHeight: '1.2'
                }}>
                  {item.title}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-4 py-1.5 rounded-full bg-[var(--color-primary-500)]/20 text-[var(--color-primary-400)] text-sm font-semibold uppercase tracking-wider">
                    {getMediaLabel()}
                  </span>
                  {item.releaseYear && (
                    <span className="text-[var(--text-tertiary)] text-sm font-medium">{item.releaseYear}</span>
                  )}
                </div>
              </div>
              
              <h3 className="font-bold text-[var(--text-primary)] mb-6 text-lg flex items-center gap-3" style={{ fontFamily: 'var(--font-display)' }}>
                <TrendingUp className="w-5 h-5 text-[var(--color-primary-500)]" />
                Details
              </h3>
              <div className="space-y-3">
                {metadata.map((meta) => (
                  <div key={meta.label} className="flex justify-between items-center py-2 border-b border-[var(--border-primary)]/50 last:border-0">
                    <span className="text-[var(--text-tertiary)] font-medium text-sm">{meta.label}</span>
                    <span className="text-[var(--text-primary)] font-semibold text-sm text-right">{meta.value}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Back Button */}
            <Link
              href={backLink}
              className="inline-flex items-center gap-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {backLabel}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
