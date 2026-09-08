'use client';

import { motion } from 'framer-motion';
import { Star, Award } from 'lucide-react';
import Link from 'next/link';

interface MediaCardProps {
  id: string;
  title: string;
  poster: string;
  banner: string;
  type: string;
  rating?: number;
  year?: number;
  whyItMattered?: string;
  collections?: string[];
  isMasterpiece?: boolean;
  showFullDetails?: boolean;
  language?: string;
  episodeCount?: number;
}

export default function MediaCard({
  id,
  title,
  poster,
  banner,
  type,
  rating,
  year,
  whyItMattered,
  collections,
  isMasterpiece = false,
  showFullDetails = false,
  language,
  episodeCount,
}: MediaCardProps) {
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

  // Get masterpiece type based on category
  const getMasterpieceType = () => {
    if (collections && collections.includes('Masterpieces')) {
      if (collections.includes('Mind-Blowing Stories')) return 'Psychological Masterpiece';
      if (collections.includes('Peak Fiction')) return 'Storytelling Masterpiece';
      if (collections.includes('Epic Fantasy')) return 'Epic Masterpiece';
      return 'Masterpiece';
    }
    return null;
  };

  const masterpieceType = getMasterpieceType();

  return (
    <Link href={`/${getTypePath(type)}/${id}`} className="no-underline">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -8, scale: 1.03 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative flex flex-col w-full overflow-hidden rounded-lg bg-[#171717] border border-white/5 transition-all duration-300 ease-out cursor-pointer hover:border-white/15 hover:shadow-2xl hover:shadow-black/40"
      >
        {/* Poster - Netflix Style */}
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#0a0a0a]">
          <img
            src={poster}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
            loading="lazy"
          />
          
          {/* Netflix-style Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          
          {/* Rating Badge - Netflix Style */}
          {rating && (
            <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded bg-black/80 backdrop-blur-sm border border-white/10">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span className="text-xs sm:text-xs font-semibold text-white font-inter">{rating}</span>
            </div>
          )}

          {/* Masterpiece Badge - Netflix Style */}
          {isMasterpiece && masterpieceType && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded bg-gradient-to-br from-red-600 to-red-800 backdrop-blur-sm border border-white/10">
              <Award className="w-3 h-3 text-white fill-white" />
              <span className="text-[10px] font-bold text-white font-inter leading-none uppercase">
                {masterpieceType}
              </span>
            </div>
          )}
        </div>

        {/* Content - Netflix Style */}
        <div className="p-3 sm:p-3">
          <h3 className="font-semibold text-white text-sm sm:text-sm font-inter leading-tight line-clamp-1 mb-1">
            {title}
          </h3>

          {year && (
            <p className="text-xs sm:text-xs text-gray-400 mb-1 font-inter font-normal">
              {year}
            </p>
          )}

          {language && (
            <p className="text-xs sm:text-xs text-gray-500 mb-1 font-inter font-normal">
              {language}
            </p>
          )}

          {episodeCount && (
            <p className="text-xs sm:text-xs text-gray-500 mb-2 font-inter font-normal">
              {episodeCount} {episodeCount === 1 ? 'episode' : 'episodes'}
            </p>
          )}

          {/* Description for masterpieces */}
          {showFullDetails && whyItMattered && (
            <p className="text-xs sm:text-xs text-gray-400 mb-2 font-inter leading-relaxed line-clamp-2">
              {whyItMattered}
            </p>
          )}

          {collections && collections.length > 0 && !showFullDetails && (
            <div className="flex flex-wrap gap-1">
              {collections.slice(0, 1).map((collection) => (
                <span
                  key={collection}
                  className="text-[10px] sm:text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-gray-400 font-inter font-medium uppercase tracking-wider"
                >
                  {collection}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
