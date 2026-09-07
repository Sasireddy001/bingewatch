'use client';

import { useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { Plus, X, Star, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { DataBackup } from '@/components/admin/DataBackup';
import { CollectionsManager } from '@/components/admin/CollectionsManager';
import { BulkAdd } from '@/components/admin/BulkAdd';
import { BulkEdit } from '@/components/admin/BulkEdit';
import { SmartImportWizard } from '@/components/admin/SmartImportWizard';

export default function AdminPage() {
  const { addItem, collections } = useMediaStore();
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'movie' as MediaType,
    category: '',
    genres: [] as string[],
    poster: '',
    banner: '',
    releaseYear: new Date().getFullYear(),
    status: 'watching' as MediaStatus,
    personalRating: 0,
    personalReview: '',
    isFavorite: false,
    runtime: 0,
    platform: '',
    tags: [] as string[],
    collections: [] as string[],
  });

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter((g) => g !== genre)
        : [...prev.genres, genre],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addItem({
      ...formData,
      watchHistory: [],
    });
    setIsOpen(false);
    setFormData({
      title: '',
      description: '',
      type: 'movie',
      category: '',
      genres: [],
      poster: '',
      banner: '',
      releaseYear: new Date().getFullYear(),
      status: 'watching',
      personalRating: 0,
      personalReview: '',
      isFavorite: false,
      runtime: 0,
      platform: '',
      tags: [],
      collections: [],
    });
  };

  return (
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <div className="flex flex-wrap gap-3">
          <SmartImportWizard />
          <DataBackup />
          <BulkAdd />
          <BulkEdit />
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
        </div>
      </div>

      <div className="space-y-8">
        <CollectionsManager />
      </div>

      {/* Add Item Modal */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Add to Archive</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['movie', 'anime', 'series', 'game'] as MediaType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData({ ...formData, type, category: '', genres: [] })}
                      className={`py-3 px-4 rounded-lg font-medium capitalize transition-all ${
                        formData.type === type
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter title..."
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter description..."
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select category...</option>
                  {categories[formData.type].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Genres */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Genres</label>
                <div className="flex flex-wrap gap-2">
                  {categories[formData.type].map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => handleGenreToggle(genre)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        formData.genres.includes(genre)
                          ? 'bg-purple-500 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* Release Year */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
                <input
                  type="number"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="watching">Watching</option>
                  <option value="playing">Playing</option>
                  <option value="completed">Completed</option>
                  <option value="planned">Planned</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>

              {/* Personal Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Personal Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setFormData({ ...formData, personalRating: rating })}
                      className={`p-2 rounded-lg transition-all ${
                        formData.personalRating >= rating
                          ? 'text-yellow-400'
                          : 'text-gray-600 hover:text-gray-400'
                      }`}
                    >
                      <Star className={`w-6 h-6 ${formData.personalRating >= rating ? 'fill-current' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Is Favorite */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, isFavorite: !formData.isFavorite })}
                  className={`p-3 rounded-lg transition-all ${
                    formData.isFavorite
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <Heart className={`w-6 h-6 ${formData.isFavorite ? 'fill-current' : ''}`} />
                </button>
                <span className="text-gray-300">Mark as Favorite</span>
              </div>

              {/* Runtime (for movies/series) */}
              {(formData.type === 'movie' || formData.type === 'series') && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Runtime (minutes)</label>
                  <input
                    type="number"
                    value={formData.runtime}
                    onChange={(e) => setFormData({ ...formData, runtime: parseInt(e.target.value) || 0 })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter runtime..."
                  />
                </div>
              )}

              {/* Platform (for games) */}
              {formData.type === 'game' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
                  <input
                    type="text"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter platform..."
                  />
                </div>
              )}

              {/* Poster URL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Poster URL</label>
                <input
                  type="url"
                  value={formData.poster}
                  onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter poster URL..."
                />
              </div>

              {/* Banner URL */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Banner URL</label>
                <input
                  type="url"
                  value={formData.banner}
                  onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter banner URL..."
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags.join(', ')}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., must-watch, classic, favorite"
                />
              </div>

              {/* Collections */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Collections</label>
                <div className="flex flex-wrap gap-2">
                  {collections.map((collection) => (
                    <button
                      key={collection.id}
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          collections: formData.collections.includes(collection.id)
                            ? formData.collections.filter((c) => c !== collection.id)
                            : [...formData.collections, collection.id],
                        });
                      }}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                        formData.collections.includes(collection.id)
                          ? 'bg-purple-500 text-white'
                          : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                      }`}
                      style={
                        formData.collections.includes(collection.id)
                          ? { backgroundColor: collection.color }
                          : {}
                      }
                    >
                      {collection.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Review */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Personal Review</label>
                <textarea
                  value={formData.personalReview}
                  onChange={(e) => setFormData({ ...formData, personalReview: e.target.value })}
                  rows={4}
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Write your review..."
                />
              </div>

              {/* Submit */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-6 py-3 rounded-lg bg-gray-700 text-white font-medium hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity"
                >
                  Add to Archive
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
