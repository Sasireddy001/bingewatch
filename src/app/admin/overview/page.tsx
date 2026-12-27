'use client';

import { useState, useEffect, useMemo } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { useAnalytics } from '@/contexts/AnalyticsContext';
import { MediaItem, MediaType, MediaStatus } from '@/types/media';
import { Plus, X, Star, Heart, LayoutDashboard, Database, FolderPlus, Sparkles, BarChart3, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DataBackup } from '@/components/admin/DataBackup';
import { CollectionsManager } from '@/components/admin/CollectionsManager';
// import { BulkAdd } from '@/components/admin/BulkAdd';
// import { BulkEdit } from '@/components/admin/BulkEdit';
import { SmartImportWizard } from '@/components/admin/SmartImportWizard';
// import { BulkSmartImportWizard } from '@/components/admin/BulkSmartImportWizard';
import AddMedia from '@/components/admin/AddMedia';
import MusicManager from '@/components/admin/MusicManager';
import EditMedia from '@/components/admin/EditMedia';

function AdminOverviewContent() {
  const { addItem, collections, items, loadCatalog, isLoading, error } = useMediaStoreV2();
  const { uniqueVisitors, mostViewedTitle, mostViewedCollection, lastVisitorTimestamp, resetAnalytics } = useAnalytics();
  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'add' | 'collections' | 'backup' | 'bulk'>('add');
  const [showAddMedia, setShowAddMedia] = useState(false);
  const [showEditMedia, setShowEditMedia] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showCollectionsModal, setShowCollectionsModal] = useState(false);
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

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Load catalog on mount
  useEffect(() => {
    if (isMounted) {
      loadCatalog().catch(err => {
        console.error('Failed to load catalog:', err);
      });
    }
  }, [isMounted, loadCatalog]);

  if (!isMounted) {
    return null;
  }

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
        <div style={{ color: '#9ca3af', fontSize: 'clamp(14px, 2.5vw, 18px)' }}>Loading catalog...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)' }}>
        <div style={{ color: '#ef4444', fontSize: 'clamp(14px, 2.5vw, 18px)' }}>Error: {error}</div>
        <button 
          onClick={() => loadCatalog()}
          style={{ marginTop: '16px', padding: '8px 16px', backgroundColor: '#3b82f6', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
        >
          Retry
        </button>
      </div>
    );
  }

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  // Calculate statistics with memoization
  const stats = useMemo(() => ({
    total: items.length,
    collections: collections.length,
    movies: items.filter(i => i.type === 'movie').length,
    anime: items.filter(i => i.type === 'anime').length,
    series: items.filter(i => i.type === 'series').length,
    games: items.filter(i => i.type === 'game').length,
    music: items.filter(i => i.type === 'music').length,
    favorites: items.filter(i => i.isFavorite).length,
  }), [items, collections]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addItem({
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
      alert('Successfully added to archive!');
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message);
      } else {
        alert('Failed to add item. Please try again.');
      }
    }
  };

  const handleImportMedia = async (result: { provider: string; providerId: string | number; type: MediaType }) => {
    try {
      const response = await fetch(
        `/api/details?provider=${result.provider}&id=${result.providerId}&type=${result.type}`
      );
      const data = await response.json();

      if (data.details) {
        try {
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
              provider: result.provider as any,
              id: result.providerId,
            },
            providerMetadata: data.details.providerMetadata,
          });
          setShowAddMedia(false);
          alert('Successfully added to archive!');
        } catch (error) {
          if (error instanceof Error) {
            alert(error.message);
          } else {
            alert('Failed to add item. Please try again.');
          }
        }
      } else {
        alert('No details found for this item. Please try again.');
      }
    } catch (error) {

      alert('Failed to fetch item details. Please try again.');
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0a0a', paddingBottom: '48px', paddingTop: 'clamp(64px, 8vw, 96px)', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', padding: '0 clamp(12px, 3vw, 16px)', width: '100%', overflowX: 'hidden' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 'clamp(24px, 4vw, 32px)' }}
        >
          <h1 style={{ 
            fontSize: 'clamp(24px, 4vw, 36px)',
            fontWeight: 'bold',
            color: '#fafafa',
            marginBottom: 'clamp(6px, 2vw, 8px)',
            fontFamily: 'Inter, sans-serif',
            display: 'flex',
            alignItems: 'center',
            gap: 'clamp(8px, 2vw, 12px)'
          }}>
            <LayoutDashboard style={{ width: 'clamp(32px, 5vw, 40px)', height: 'clamp(32px, 5vw, 40px)', color: '#a855f7' }} />
            Admin Dashboard
          </h1>
          <p style={{ color: '#9ca3af', fontSize: 'clamp(13px, 2.5vw, 18px)', fontFamily: 'Inter, sans-serif' }}>
            Manage your entertainment archive
          </p>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(8px, 2vw, 12px)', marginBottom: 'clamp(24px, 4vw, 32px)', alignItems: 'stretch', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}
        >
          {/* <BulkSmartImportWizard /> */}
          <SmartImportWizard />
          <DataBackup />
          {/* <BulkAdd /> */}
          {/* <BulkEdit /> */}
          <button
            onClick={() => setShowAddMedia(true)}
            style={{
              padding: 'clamp(10px, 2.5vw, 12px) clamp(16px, 3vw, 24px)',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
              color: '#ffffff',
              fontWeight: '600',
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              fontFamily: 'Inter, sans-serif',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(6px, 2vw, 8px)',
              transition: 'opacity 0.2s',
              height: 'clamp(36px, 6vw, 44px)',
              flexShrink: 0
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
          >
            <Plus style={{ width: 'clamp(16px, 4vw, 20px)', height: 'clamp(16px, 4vw, 20px)' }} />
            Add Media
          </button>
          <button
            onClick={() => setShowEditMedia(true)}
            style={{
              padding: 'clamp(10px, 2.5vw, 12px) clamp(16px, 3vw, 24px)',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
              color: '#ffffff',
              fontWeight: '600',
              fontSize: 'clamp(12px, 2.5vw, 14px)',
              fontFamily: 'Inter, sans-serif',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(6px, 2vw, 8px)',
              transition: 'opacity 0.2s',
              height: 'clamp(36px, 6vw, 44px)',
              flexShrink: 0
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}
          >
            <Star style={{ width: 'clamp(16px, 4vw, 20px)', height: 'clamp(16px, 4vw, 20px)' }} />
            Edit Media
          </button>
        </motion.div>

        {/* Bento Grid Dashboard */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'clamp(12px, 3vw, 16px)', width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
          {/* Stats Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '16px',
              padding: '24px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#a855f7';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#262626';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
            onClick={() => setShowStatsModal(true)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <BarChart3 style={{ width: '24px', height: '24px', color: '#a855f7' }} />
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
                Archive Statistics
              </h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '16px', border: '1px solid #333333' }}>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>{stats.total}</p>
                <p style={{ color: '#9ca3af', fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>Total Items</p>
              </div>
              <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '16px', border: '1px solid #333333' }}>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>{stats.collections}</p>
                <p style={{ color: '#9ca3af', fontSize: '13px', fontFamily: 'Inter, sans-serif' }}>Collections</p>
              </div>
            </div>
          </motion.div>

          {/* Music Management Card */}
          <MusicManager />

          {/* Collections Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '16px',
              padding: 'clamp(16px, 4vw, 24px)',
              cursor: 'pointer',
              transition: 'border-color 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ec4899';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#262626';
            }}
            onClick={() => setShowCollectionsModal(true)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 12px)', marginBottom: 'clamp(12px, 3vw, 16px)' }}>
              <FolderPlus style={{ width: 'clamp(20px, 4vw, 24px)', height: 'clamp(20px, 4vw, 24px)', color: '#ec4899' }} />
              <h3 style={{ fontSize: 'clamp(16px, 3vw, 20px)', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
                Collections
              </h3>
            </div>
            <p style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: 'bold', color: '#fafafa', marginBottom: 'clamp(6px, 2vw, 8px)', fontFamily: 'Inter, sans-serif' }}>{collections.length}</p>
            <p style={{ color: '#9ca3af', fontSize: 'clamp(12px, 2.5vw, 14px)', fontFamily: 'Inter, sans-serif' }}>Active collections</p>
          </motion.div>

          {/* Quick Add Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '16px',
              padding: 'clamp(16px, 4vw, 24px)',
              cursor: 'pointer',
              transition: 'border-color 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#262626';
            }}
            onClick={() => {
              setIsOpen(true);
              setActiveTab('add');
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 12px)', marginBottom: 'clamp(12px, 3vw, 16px)' }}>
              <Sparkles style={{ width: 'clamp(20px, 4vw, 24px)', height: 'clamp(20px, 4vw, 24px)', color: '#fbbf24' }} />
              <h3 style={{ fontSize: 'clamp(16px, 3vw, 20px)', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
                Smart Import
              </h3>
            </div>
            <p style={{ color: '#9ca3af', fontSize: 'clamp(12px, 2.5vw, 14px)', fontFamily: 'Inter, sans-serif' }}>Auto-fetch from APIs</p>
          </motion.div>

          {/* Reset Analytics Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              backgroundColor: '#171717',
              border: '1px solid #262626',
              borderRadius: '16px',
              padding: 'clamp(16px, 4vw, 24px)',
              cursor: 'pointer',
              transition: 'border-color 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#262626';
            }}
            onClick={() => {
              if (confirm('Are you sure you want to reset all analytics data? This cannot be undone.')) {
                resetAnalytics();
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 12px)', marginBottom: 'clamp(12px, 3vw, 16px)' }}>
              <RotateCcw style={{ width: 'clamp(20px, 4vw, 24px)', height: 'clamp(20px, 4vw, 24px)', color: '#ef4444' }} />
              <h3 style={{ fontSize: 'clamp(16px, 3vw, 20px)', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
                Reset Analytics
              </h3>
            </div>
            <p style={{ color: '#9ca3af', fontSize: 'clamp(12px, 2.5vw, 14px)', fontFamily: 'Inter, sans-serif', marginBottom: 'clamp(12px, 3vw, 16px)' }}>Clear all visitor data</p>
            <div style={{ marginTop: 'clamp(12px, 3vw, 16px)', paddingTop: 'clamp(12px, 3vw, 16px)', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <p style={{ fontSize: 'clamp(11px, 2vw, 12px)', color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>Unique Visitors: {uniqueVisitors}</p>
              {mostViewedTitle && <p style={{ fontSize: 'clamp(11px, 2vw, 12px)', color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>Most Viewed: {mostViewedTitle}</p>}
              {mostViewedCollection && <p style={{ fontSize: 'clamp(11px, 2vw, 12px)', color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>Top Collection: {mostViewedCollection}</p>}
              {lastVisitorTimestamp && <p style={{ fontSize: 'clamp(11px, 2vw, 12px)', color: '#6b7280', fontFamily: 'Inter, sans-serif' }}>Last Visit: {new Date(lastVisitorTimestamp).toLocaleDateString()}</p>}
            </div>
          </motion.div>
        </div>

        {/* Tab Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ marginTop: '32px' }}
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
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '32px', maxWidth: '56rem', width: '100%', margin: '32px 0' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>Add to Archive</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#fafafa';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#9ca3af';
                  }}
                >
                  <X style={{ width: '24px', height: '24px' }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      placeholder="Enter title..."
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="movie">Movie</option>
                      <option value="anime">Anime</option>
                      <option value="series">Series</option>
                      <option value="game">Game</option>
                      <option value="music">Music</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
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
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Release Year</label>
                    <input
                      type="number"
                      value={formData.releaseYear}
                      onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="watching">Watching</option>
                      <option value="playing">Playing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                      <option value="dropped">Dropped</option>
                    </select>
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Poster URL</label>
                    <input
                      type="url"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      placeholder="https://..."
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Banner URL</label>
                    <input
                      type="url"
                      value={formData.banner}
                      onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      placeholder="https://..."
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical' }}
                      placeholder="Enter description..."
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Genres</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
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
                          style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontFamily: 'Inter, sans-serif',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: formData.genres.includes(genre) ? '#a855f7' : 'rgba(255, 255, 255, 0.1)',
                            color: formData.genres.includes(genre) ? '#ffffff' : '#d1d5db',
                            transition: 'all 0.2s'
                          }}
                        >
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Personal Rating</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => setFormData({ ...formData, personalRating: rating })}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            transition: 'all 0.2s',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: formData.personalRating === rating ? '#fbbf24' : 'rgba(255, 255, 255, 0.1)',
                            color: formData.personalRating === rating ? '#000000' : '#d1d5db',
                            fontWeight: '600',
                            fontSize: '14px',
                            fontFamily: 'Inter, sans-serif'
                          }}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, isFavorite: !formData.isFavorite })}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '12px',
                        fontWeight: '600',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: formData.isFavorite ? '#ef4444' : 'rgba(255, 255, 255, 0.1)',
                        color: formData.isFavorite ? '#ffffff' : '#d1d5db',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Heart style={{ width: '20px', height: '20px', fill: formData.isFavorite ? 'currentColor' : 'none' }} />
                      Favorite
                    </button>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', paddingTop: '24px', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      borderRadius: '12px',
                      backgroundColor: '#374151',
                      color: '#fafafa',
                      fontWeight: '600',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#4b5563';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#374151';
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                      color: '#ffffff',
                      fontWeight: '600',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1';
                    }}
                  >
                    Add to Archive
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics Modal */}
      <AnimatePresence>
        {showStatsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '16px', padding: '32px', maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                  <BarChart3 style={{ width: '28px', height: '28px', color: '#a855f7', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Archive Statistics</span>
                </h2>
                <button
                  onClick={() => setShowStatsModal(false)}
                  style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.2s', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#fafafa';
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#9ca3af';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <X style={{ width: '24px', height: '24px' }} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.total}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Total Items</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.collections}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Collections</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.movies}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Movies</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.anime}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Anime</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.series}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Series</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.games}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Games</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.music}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Music</p>
                </div>
                <div style={{ backgroundColor: '#262626', borderRadius: '12px', padding: '20px', border: '1px solid #333' }}>
                  <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>{stats.favorites}</p>
                  <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Favorites</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collections Modal */}
      <AnimatePresence>
        {showCollectionsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '24px', padding: '24px', maxWidth: '56rem', width: '100%', margin: '16px 0' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                  <FolderPlus style={{ width: '24px', height: '24px', color: '#ec4899', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Collections</span>
                </h2>
                <button
                  onClick={() => setShowCollectionsModal(false)}
                  style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#fafafa';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#9ca3af';
                  }}
                >
                  <X style={{ width: '24px', height: '24px' }} />
                </button>
              </div>

              <CollectionsManager />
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

      {/* Edit Media Modal */}
      <AnimatePresence>
        {showEditMedia && (
          <EditMedia
            onCancel={() => setShowEditMedia(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminOverview() {
  return <AdminOverviewContent />;
}
