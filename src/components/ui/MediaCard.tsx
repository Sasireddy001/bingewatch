'use client';

import { motion } from 'framer-motion';
import { Star, Play } from 'lucide-react';
import Link from 'next/link';

interface MediaCardProps {
  id: string;
  title: string;
  poster?: string;
  banner?: string;
  type: string;
  rating?: number;
  year?: number;
  description?: string;
  whyItMattered?: string;
  collections?: string[];
  onClick?: () => void;
}

export default function MediaCard({
  id,
  title,
  poster,
  banner,
  type,
  rating,
  year,
  description,
  whyItMattered,
  collections,
  onClick,
}: MediaCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 backdrop-blur-sm cursor-pointer"
      onClick={onClick}
    >
      {/* Image */}
      <div className="relative aspect-[2/3] overflow-hidden">
        {poster ? (
          <img
            src={poster}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : banner ? (
          <img
            src={banner}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/50 to-pink-900/50" />
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Play className="w-8 h-8 text-white fill-current" />
          </div>
        </div>

        {/* Rating Badge */}
        {rating && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/80 backdrop-blur-sm flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-semibold text-white">{rating}</span>
          </div>
        )}

        {/* Type Badge */}
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/80 backdrop-blur-sm">
          <span className="text-xs font-medium text-white capitalize">{type}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">{title}</h3>
        
        {year && (
          <p className="text-sm text-gray-400 mb-2">{year}</p>
        )}

        {whyItMattered && (
          <p className="text-sm text-gray-400 line-clamp-2 italic">"{whyItMattered}"</p>
        )}

        {collections && collections.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {collections.slice(0, 2).map((collection) => (
              <span
                key={collection}
                className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs"
              >
                {collection}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
