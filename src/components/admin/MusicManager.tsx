'use client';

import { useState, useEffect } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { Music, Check, X, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MusicManager() {
  const { items, filterByType } = useMediaStore();
  const music = filterByType('music');
  const [isOpen, setIsOpen] = useState(false);
  const [needsReset, setNeedsReset] = useState(false);

  // Check if music items have audioAssetId field
  useEffect(() => {
    const missingField = music.some(track => !('audioAssetId' in track));
    if (missingField) {
      console.log('[MusicManager] Music items missing audioAssetId field');
      setNeedsReset(true);
    }
  }, [music]);

  const handleResetStore = () => {
    console.log('[MusicManager] Resetting store...');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('media-storage');
    }
    window.location.reload();
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        style={{
          backgroundColor: '#171717',
          border: '1px solid #262626',
          borderRadius: '16px',
          padding: '24px',
          cursor: 'pointer',
          transition: 'border-color 0.2s'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#a855f7';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#262626';
        }}
        onClick={() => setIsOpen(true)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <Music style={{ width: '24px', height: '24px', color: '#a855f7' }} />
          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>
            Music Management
          </h3>
        </div>
        <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#fafafa', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>{music.length}</p>
        <p style={{ color: '#9ca3af', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Music tracks</p>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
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
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '56rem', width: '100%', margin: '16px 0' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                  <Music style={{ width: '24px', height: '24px', color: '#a855f7', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Music Management</span>
                </h2>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleResetStore}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: needsReset ? '#ef4444' : '#404040',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: '600',
                      fontFamily: 'Inter, sans-serif',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: 'none',
                      transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1';
                    }}
                    title="Clear localStorage and reload"
                  >
                    <RefreshCw style={{ width: '14px', height: '14px' }} />
                    {needsReset ? 'Reset Store' : 'Clear Cache'}
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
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
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto' }}>
                {music.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '48px', color: '#9ca3af' }}>
                    <p style={{ fontSize: '16px', fontFamily: 'Inter, sans-serif' }}>No music tracks found</p>
                    <p style={{ fontSize: '14px', marginTop: '8px', fontFamily: 'Inter, sans-serif' }}>Add music through the catalog or import from external sources</p>
                  </div>
                ) : (
                  music.map((track) => (
                    <motion.div
                      key={track.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        backgroundColor: '#262626',
                        border: '1px solid #404040',
                        borderRadius: '12px',
                        padding: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                      }}
                    >
                      {/* Track Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#fafafa', marginBottom: '4px', fontFamily: 'Inter, sans-serif' }}>
                          {track.title}
                        </h4>
                        <p style={{ fontSize: '14px', color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>
                          {track.category} • {track.releaseYear}
                        </p>
                      </div>

                      {/* Audio Status */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {track.audioAssetId ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22c55e' }}>
                            <Check style={{ width: '16px', height: '16px' }} />
                            <span style={{ fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Audio Ready</span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}>
                            <X style={{ width: '16px', height: '16px' }} />
                            <span style={{ fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>No Audio</span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
