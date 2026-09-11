'use client';

import { useState, useEffect } from 'react';
import { useMediaStore } from '@/store/mediaStore';
import { Music, Upload, Play, Check, X, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Client-side logger that sends logs to server
const logToServer = (type: string, data: any) => {
  console.log(`[${type}]`, data);
  // Send to server for Vercel dashboard visibility
  fetch('/api/debug/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, data, timestamp: new Date().toISOString() }),
  }).catch(err => console.error('Failed to send logs to server:', err));
};

export default function MusicManager() {
  const { items, filterByType, updateItem } = useMediaStore();
  const music = filterByType('music');
  const [isOpen, setIsOpen] = useState(false);
  const [uploadingTrackId, setUploadingTrackId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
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
    localStorage.removeItem('media-storage');
    window.location.reload();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>, trackId: string) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.error('No file selected');
      return;
    }

    logToServer('UPLOAD_START', {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      trackId,
    });
    
    // Log track state before upload
    const trackBefore = music.find(t => t.id === trackId);
    logToServer('TRACK_BEFORE_UPLOAD', trackBefore ? {
      id: trackBefore.id,
      title: trackBefore.title,
      audioAssetId: trackBefore.audioAssetId,
      hasAudioAssetId: 'audioAssetId' in trackBefore,
    } : 'NOT FOUND');
    
    setUploadingTrackId(trackId);
    setUploadProgress(prev => ({ ...prev, [trackId]: 0 }));

    try {
      // Get audio duration on client side (works on mobile)
      let duration = 0;
      try {
        duration = await new Promise<number>((resolve, reject) => {
          const audio = new Audio();
          audio.src = URL.createObjectURL(file);
          
          audio.addEventListener('loadedmetadata', () => {
            URL.revokeObjectURL(audio.src);
            resolve(audio.duration);
          });
          
          audio.addEventListener('error', () => {
            URL.revokeObjectURL(audio.src);
            resolve(0); // Default to 0 if duration can't be read
          });
          
          // Timeout after 5 seconds
          setTimeout(() => {
            URL.revokeObjectURL(audio.src);
            resolve(0);
          }, 5000);
        });
      } catch (error) {
        console.error('Failed to get audio duration:', error);
        duration = 0;
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('trackId', trackId);
      formData.append('duration', duration.toString());

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => ({
          ...prev,
          [trackId]: Math.min((prev[trackId] || 0) + 10, 90)
        }));
      }, 200);

      const response = await fetch('/api/admin/music/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setUploadProgress(prev => ({ ...prev, [trackId]: 100 }));

      const data = await response.json();

      console.log('=== STEP 1: UPLOAD RESPONSE ===');
      console.log('[STEP 1] Track ID:', trackId);
      console.log('[STEP 1] Audio URL:', data.audioAsset?.publicUrl);

      // Send to server for logging
      fetch('/api/debug/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type: 'STEP_1_UPLOAD_RESPONSE', 
          data: {
            trackId,
            audioUrl: data.audioAsset?.publicUrl,
          },
          timestamp: new Date().toISOString()
        }),
      }).catch(err => console.error('Failed to send logs:', err));

      if (data.success) {
        console.log('=== STEP 2: BEFORE UPDATE ITEM ===');
        const trackBefore = music.find(t => t.id === trackId);
        console.log('[STEP 2] Has audioAssetId:', 'audioAssetId' in (trackBefore || {}));

        // Send to server
        fetch('/api/debug/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            type: 'STEP_2_BEFORE_UPDATE', 
            data: {
              trackId,
              hasAudioAssetId: 'audioAssetId' in (trackBefore || {}),
            },
            timestamp: new Date().toISOString()
          }),
        }).catch(err => console.error('Failed to send logs:', err));

        console.log('=== STEP 2: CALLING UPDATE ITEM ===');
        updateItem(trackId, {
          audioAssetId: data.audioAsset.publicUrl,
        });

        console.log('=== STEP 3: AFTER UPDATE ITEM ===');
        setTimeout(() => {
          const { items } = useMediaStore.getState();
          const trackAfter = items.find(i => i.id === trackId);
          console.log('[STEP 3] Has audioAssetId:', 'audioAssetId' in (trackAfter || {}));
          console.log('[STEP 3] audioAssetId value:', trackAfter?.audioAssetId);

          // Send to server
          fetch('/api/debug/logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              type: 'STEP_3_AFTER_UPDATE', 
              data: {
                trackId,
                hasAudioAssetId: 'audioAssetId' in (trackAfter || {}),
                audioAssetId: trackAfter?.audioAssetId,
              },
              timestamp: new Date().toISOString()
            }),
          }).catch(err => console.error('Failed to send logs:', err));

          console.log('=== STEP 3: LOCALSTORAGE ===');
          const localStorageData = localStorage.getItem('media-storage');
          if (localStorageData) {
            try {
              const parsed = JSON.parse(localStorageData);
              console.log('[STEP 3] localStorage version:', parsed.version);
              const localStorageItem = parsed.state?.items?.find((i: any) => i.id === trackId);
              console.log('[STEP 3] localStorage has audioAssetId:', localStorageItem ? 'audioAssetId' in localStorageItem : false);

              // Send to server
              fetch('/api/debug/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                  type: 'STEP_3_LOCALSTORAGE', 
                  data: {
                    version: parsed.version,
                    hasAudioAssetId: localStorageItem ? 'audioAssetId' in localStorageItem : false,
                    audioAssetId: localStorageItem?.audioAssetId,
                  },
                  timestamp: new Date().toISOString()
                }),
              }).catch(err => console.error('Failed to send logs:', err));
            } catch (e) {
              console.error('[STEP 3] Failed to parse localStorage:', e);
            }
          }
        }, 100);

        setPreviewUrl(data.audioAsset.publicUrl);
        alert('Audio uploaded successfully!');
      } else {
        console.error('[STEP 1] Upload failed:', data.error);
        alert('Upload failed: ' + data.error);
      }
    } catch (error) {
      console.error('[STEP 1] Upload error:', error);
      alert('Upload failed');
    } finally {
      setUploadingTrackId(null);
      setUploadProgress(prev => ({ ...prev, [trackId]: 0 }));
    }
  };

  const handlePreview = (url: string) => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setPreviewUrl(url);
      setIsPlaying(true);
    }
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

              {/* Storage Warning - Server-side only check */}
              {/* Environment variables are checked server-side in the upload route */}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto' }}>
                {music.map((track) => (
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

                    {/* Upload Button */}
                    <label
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: '#a855f7',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '600',
                        fontFamily: 'Inter, sans-serif',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'opacity 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = '0.9';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = '1';
                      }}
                    >
                      {uploadingTrackId === track.id ? (
                        <>
                          <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
                          {uploadProgress[track.id] || 0}%
                        </>
                      ) : (
                        <>
                          <Upload style={{ width: '16px', height: '16px' }} />
                          Upload
                        </>
                      )}
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileSelect(e, track.id)}
                        disabled={uploadingTrackId === track.id}
                        style={{ display: 'none' }}
                      />
                    </label>

                    {/* Preview Button */}
                    {track.audioAssetId && (
                      <button
                        onClick={() => handlePreview(track.audioAssetId || '')}
                        style={{
                          padding: '8px 16px',
                          borderRadius: '8px',
                          backgroundColor: '#171717',
                          border: '1px solid #404040',
                          color: '#fafafa',
                          fontSize: '14px',
                          fontWeight: '600',
                          fontFamily: 'Inter, sans-serif',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#a855f7';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#404040';
                        }}
                      >
                        <Play style={{ width: '16px', height: '16px' }} />
                        Preview
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Audio Preview */}
              <AnimatePresence>
                {previewUrl && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    style={{
                      marginTop: '24px',
                      padding: '16px',
                      backgroundColor: '#262626',
                      border: '1px solid #404040',
                      borderRadius: '12px',
                    }}
                  >
                    <audio
                      src={previewUrl}
                      controls
                      autoPlay={isPlaying}
                      style={{ width: '100%' }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
