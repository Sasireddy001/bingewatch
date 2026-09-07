'use client';

import { useState } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { useAnalytics } from '@/contexts/AnalyticsContext';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { Plus, X, Star, Heart, LayoutDashboard, Database, FolderPlus, Sparkles, Users, BarChart3, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DataBackup } from '@/components/admin/DataBackup';
import { CollectionsManager } from '@/components/admin/CollectionsManager';
import { BulkAdd } from '@/components/admin/BulkAdd';
import { BulkEdit } from '@/components/admin/BulkEdit';
import { SmartImportWizard } from '@/components/admin/SmartImportWizard';
import AddMedia from '@/components/admin/AddMedia';
import AdminProtection from '@/components/admin/AdminProtection';

function AdminPageContent() {
  const { addItem, collections, items } = useMediaStore();
  const { uniqueVisitors, mostViewedTitle, mostViewedCollection, lastVisitorTimestamp, resetAnalytics } = useAnalytics();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'add' | 'collections' | 'backup' | 'bulk'>('add');
  const [showAddMedia, setShowAddMedia] = useState(false);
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

  const handleImportMedia = async (result: any) => {
    // Fetch full details from provider
    try {
      const response = await fetch(
        `/api/details?provider=${result.provider}&id=${result.providerId}&type=${result.type}`
      );
      const data = await response.json();
      
      if (data.details) {
        // Import with provider metadata
        addItem({
          title: data.details.title,
          description: data.details.description,
          type: result.type,
          category: data.details.genres?.[0] || '',
          genres: data.details.genres || [],
          poster: data.details.poster,
          banner: data.details.banner,
          releaseYear: data.details.releaseYear,
          status: 'planned',
          personalRating: 0,
          personalReview: '',
          isFavorite: false,
          runtime: data.details.providerMetadata?.runtime,
          platform: data.details.providerMetadata?.platforms?.[0],
          tags: [],
          collections: [],
          watchHistory: [],
          external: {
            provider: result.provider,
            id: result.providerId,
          },
          providerMetadata: data.details.providerMetadata,
        });
        setShowAddMedia(false);
      }
    } catch (error) {
      console.error('Import failed:', error);
    }
  };

  const tabs = [
    { id: 'add' as const, label: 'Add Content', icon: Plus },
    { id: 'collections' as const, label: 'Collections', icon: FolderPlus },
    { id: 'bulk' as const, label: 'Bulk Operations', icon: Users },
    { id: 'backup' as const, label: 'Backup & Restore', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-gradient-hero pb-12">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="h1 text-white mb-2 flex items-center gap-3">
            <LayoutDashboard className="w-10 h-10 text-purple-400" />
            Admin Dashboard
          </h1>
          <p className="text-gray-400 text-lg">Manage your entertainment archive</p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-3 mb-8"
        >
          <SmartImportWizard />
          <DataBackup />
          <BulkAdd />
          <BulkEdit />
          <button
            onClick={() => setShowAddMedia(true)}
            className="btn-primary rounded-full px-6 py-3"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Media
          </button>
        </motion.div>

        {/* Bento Grid Dashboard */}
        <div className="bento-grid">
          {/* Stats Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bento-card col-span-1 md:col-span-2"
          >
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">Archive Statistics</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 rounded-xl p-4">
                <p className="h3 text-white">{items.length}</p>
                <p className="text-gray-400 text-sm">Total Items</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <p className="h3 text-white">{collections.length}</p>
                <p className="text-gray-400 text-sm">Collections</p>
              </div>
            </div>
          </motion.div>

          {/* Collections Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bento-card"
          >
            <div className="flex items-center gap-3 mb-4">
              <FolderPlus className="w-6 h-6 text-pink-400" />
              <h3 className="text-xl font-bold text-white">Collections</h3>
            </div>
            <p className="h2 text-white mb-2">{collections.length}</p>
            <p className="text-gray-400 text-sm">Active collections</p>
          </motion.div>

          {/* Quick Add Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bento-card cursor-pointer hover:border-purple-500/50"
            onClick={() => {
              setIsOpen(true);
              setActiveTab('add');
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-6 h-6 text-yellow-400" />
              <h3 className="text-xl font-bold text-white">Smart Import</h3>
            </div>
            <p className="text-gray-400 text-sm">Auto-fetch from APIs</p>
          </motion.div>

          {/* Reset Analytics Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bento-card cursor-pointer hover:border-red-500/50"
            onClick={() => {
              if (confirm('Are you sure you want to reset all analytics data? This cannot be undone.')) {
                resetAnalytics();
              }
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <RotateCcw className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-white">Reset Analytics</h3>
            </div>
            <p className="text-gray-400 text-sm">Clear all visitor data</p>
            <div className="mt-4 pt-4 border-t border-white/10 space-y-1">
              <p className="text-xs text-gray-500">Unique Visitors: {uniqueVisitors}</p>
              {mostViewedTitle && <p className="text-xs text-gray-500">Most Viewed: {mostViewedTitle}</p>}
              {mostViewedCollection && <p className="text-xs text-gray-500">Top Collection: {mostViewedCollection}</p>}
              {lastVisitorTimestamp && <p className="text-xs text-gray-500">Last Visit: {new Date(lastVisitorTimestamp).toLocaleDateString()}</p>}
            </div>
          </motion.div>
        </div>

        {/* Tab Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8"
        >
          {activeTab === 'collections' && <CollectionsManager />}
        </motion.div>
      </div>

      {/* Add Item Modal */}
      <AnimatePresence>
        {isOpen && activeTab === 'add' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card rounded-3xl p-8 max-w-4xl w-full my-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="h3 text-white">Add to Archive</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      className="input-premium"
                      placeholder="Enter title..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                      className="input-premium"
                    >
                      <option value="movie">Movie</option>
                      <option value="anime">Anime</option>
                      <option value="series">Series</option>
                      <option value="game">Game</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-premium"
                    >
                      <option value="">Select category...</option>
                      {categories[formData.type].map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
                    <input
                      type="number"
                      value={formData.releaseYear}
                      onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                      className="input-premium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                      className="input-premium"
                    >
                      <option value="watching">Watching</option>
                      <option value="playing">Playing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                      <option value="dropped">Dropped</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Poster URL</label>
                    <input
                      type="url"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      className="input-premium"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Banner URL</label>
                    <input
                      type="url"
                      value={formData.banner}
                      onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                      className="input-premium"
                      placeholder="https://..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      className="input-premium"
                      placeholder="Enter description..."
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Genres</label>
                    <div className="flex flex-wrap gap-2">
                      {categories[formData.type].map((genre) => (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              genres: formData.genres.includes(genre)
                                ? formData.genres.filter((g) => g !== genre)
                                : [...formData.genres, genre],
                            });
                          }}
                          className={`tag ${
                            formData.genres.includes(genre)
                              ? 'bg-purple-500 text-white'
                              : 'bg-white/10 text-gray-300'
                          }`}
                        >
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Personal Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setFormData({ ...formData, personalRating: rating })}
                          className={`w-10 h-10 rounded-lg transition-all ${
                            formData.personalRating === rating
                              ? 'bg-yellow-500 text-black'
                              : 'bg-white/10 text-gray-300 hover:bg-white/20'
                          }`}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isFavorite: !formData.isFavorite })}
                      className={`px-6 py-3 rounded-xl font-medium transition-all ${
                        formData.isFavorite
                          ? 'bg-red-500 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${formData.isFavorite ? 'fill-current' : ''}`} />
                      Favorite
                    </button>
                  </div>
                </div>

                <div className="flex gap-4 pt-6 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 btn-secondary rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary rounded-xl"
                  >
                    Add to Archive
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Media Modal */}
      <AnimatePresence>
        {showAddMedia && (
          <AddMedia
            onImport={handleImportMedia}
            onCancel={() => setShowAddMedia(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminProtection>
      <AdminPageContent />
    </AdminProtection>
  );
}
