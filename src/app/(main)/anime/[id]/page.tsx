'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Star, Heart, Calendar, Clock, Award, Play, Film, Tv, Gamepad2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import { Recommendations } from '@/components/media/Recommendations';

export default function MediaDetailPage({ params }: { params: { id: string } }) {
  const { items, toggleFavorite, updateItem, deleteItem } = useMediaStore();
  const item = items.find((i) => i.id === params.id);
  const [isEditing, setIsEditing] = useState(false);
  const [editRating, setEditRating] = useState(item?.personalRating || 0);
  const [editReview, setEditReview] = useState(item?.personalReview || '');

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-gray-400">Item not found</p>
        <Link href="/" className="text-purple-400 hover:text-purple-300 mt-4 inline-block">
          Return Home
        </Link>
      </div>
    );
  }

  const handleSaveReview = () => {
    updateItem(item.id, {
      personalRating: editRating,
      personalReview: editReview,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(item.id);
      window.location.href = '/';
    }
  };

  const getTypeIcon = () => {
    switch (item.type) {
      case 'movie':
        return <Film className="w-6 h-6" />;
      case 'anime':
        return <Tv className="w-6 h-6" />;
      case 'series':
        return <Tv className="w-6 h-6" />;
      case 'game':
        return <Gamepad2 className="w-6 h-6" />;
      default:
        return <Film className="w-6 h-6" />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Banner */}
      {item.banner && (
        <div className="relative h-64 md:h-96">
          <img
            src={item.banner}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent" />
        </div>
      )}

      <div className="container mx-auto px-4 -mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="w-full md:w-72 flex-shrink-0">
            <div className="glass-card rounded-2xl overflow-hidden">
              {item.poster ? (
                <img
                  src={item.poster}
                  alt={item.title}
                  className="w-full aspect-[2/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[2/3] bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  {getTypeIcon()}
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {getTypeIcon()}
                  <span className="text-gray-400 text-sm capitalize">{item.type}</span>
                  {item.category && (
                    <span className="text-purple-400 text-sm">• {item.category}</span>
                  )}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{item.title}</h1>
                <div className="flex items-center gap-4 text-gray-400 text-sm">
                  {item.releaseYear && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {item.releaseYear}
                    </div>
                  )}
                  {item.runtime && (
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {item.runtime} min
                    </div>
                  )}
                  {item.platform && (
                    <div className="flex items-center gap-1">
                      <Play className="w-4 h-4" />
                      {item.platform}
                    </div>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => toggleFavorite(item.id)}
                className={`p-3 rounded-xl transition-all ${
                  item.isFavorite
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Heart className={`w-6 h-6 ${item.isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Rating */}
            {item.personalRating && (
              <div className="flex items-center gap-2 mb-6">
                <Star className="w-6 h-6 text-yellow-400 fill-current" />
                <span className="text-2xl font-bold text-white">{item.personalRating}</span>
                <span className="text-gray-400">/ 10</span>
              </div>
            )}

            {/* Status Badge */}
            <div className="mb-6">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                item.status === 'completed'
                  ? 'bg-green-500/20 text-green-400'
                  : item.status === 'watching' || item.status === 'playing'
                  ? 'bg-blue-500/20 text-blue-400'
                  : item.status === 'planned'
                  ? 'bg-purple-500/20 text-purple-400'
                  : 'bg-gray-500/20 text-gray-400'
              }`}>
                {item.status.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            {/* Genres */}
            {item.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {item.genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Description */}
            {item.description && (
              <div className="glass-card rounded-2xl p-6 mb-6">
                <h2 className="text-lg font-bold text-white mb-3">Description</h2>
                <p className="text-gray-300 leading-relaxed">{item.description}</p>
              </div>
            )}

            {/* Personal Review */}
            {item.personalReview && (
              <div className="glass-card rounded-2xl p-6 mb-6">
                <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" />
                  Personal Review
                </h2>
                <p className="text-gray-300 leading-relaxed italic">{item.personalReview}</p>
              </div>
            )}

            {/* Edit Review */}
            <div className="glass-card rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white">Update Rating & Review</h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-purple-400 hover:text-purple-300 text-sm"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Rating</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setEditRating(rating)}
                          className={`p-2 rounded-lg transition-all ${
                            editRating >= rating
                              ? 'text-yellow-400'
                              : 'text-gray-600 hover:text-gray-400'
                          }`}
                        >
                          <Star className={`w-6 h-6 ${editRating >= rating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Review</label>
                    <textarea
                      value={editReview}
                      onChange={(e) => setEditReview(e.target.value)}
                      rows={4}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Write your review..."
                    />
                  </div>
                  <button
                    onClick={handleSaveReview}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
                  >
                    Save Changes
                  </button>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  Click Edit to update your rating and review
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <Link
                href="/admin"
                className="flex-1 px-6 py-3 rounded-lg bg-gray-800 text-white font-medium hover:bg-gray-700 transition-colors text-center"
              >
                Add Another Item
              </Link>
              <button
                onClick={handleDelete}
                className="flex-1 px-6 py-3 rounded-lg bg-red-500/20 text-red-400 font-medium hover:bg-red-500/30 transition-colors"
              >
                Delete from Archive
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="container mx-auto px-4 py-8">
        <Recommendations itemId={item.id} />
      </div>
    </div>
  );
}
