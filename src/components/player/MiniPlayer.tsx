'use client';

import { useAudioPlayerStore } from '@/store/audioPlayerStore';
import { Play, Pause, SkipForward, SkipBack, Volume2, X, Loader2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MiniPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playTrack,
    pause,
    resume,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
  } = useAudioPlayerStore();

  const audioRef = useRef<HTMLAudioElement>(null);
  const [showVolume, setShowVolume] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const bufferingTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.error('Audio play error:', err);
        useAudioPlayerStore.getState().pause();
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = currentTime;
  }, [currentTime]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Load audio when track changes
  useEffect(() => {
    if (!audioRef.current || !currentTrack) return;

    const audioUrl = currentTrack.audioAssetId;
    const hasValidAudio = audioUrl && audioUrl.trim().length > 0;

    console.log('=== STEP 6: MINIPLAYER TRACK CHANGE ===');
    console.log('[STEP 6] Track ID:', currentTrack.id);
    console.log('[STEP 6] Track title:', currentTrack.title);
    console.log('[STEP 6] Audio URL:', audioUrl);
    console.log('[STEP 6] Has valid audio:', hasValidAudio);
    console.log('[STEP 6] Is playing:', isPlaying);
    console.log('[STEP 6] Has audioAssetId:', 'audioAssetId' in currentTrack);

    if (!hasValidAudio) {
      console.warn('[STEP 6] No valid audio URL for track:', currentTrack.title);
      // Clear the audio src to prevent empty string error
      audioRef.current.src = '';
      audioRef.current.load();
      useAudioPlayerStore.getState().pause();
      return;
    }

    console.log('[STEP 6] Setting audio.src to:', audioUrl);
    audioRef.current.src = audioUrl;
    
    // Configure audio for better streaming quality
    audioRef.current.preload = 'auto';
    audioRef.current.crossOrigin = 'anonymous';
    
    audioRef.current.load();

    console.log('[STEP 6] Audio loaded, currentSrc:', audioRef.current.currentSrc);

    // Add event listeners for debugging and quality monitoring
    const handleLoadStart = () => {
      console.log('[STEP 8] Audio load start');
      console.log('[BUFFERING] isBuffering=true');
      setIsBuffering(true);
      
      // Set timeout fallback: if canplaythrough doesn't fire in 5 seconds, play anyway
      if (bufferingTimeoutRef.current) {
        window.clearTimeout(bufferingTimeoutRef.current);
      }
      bufferingTimeoutRef.current = window.setTimeout(() => {
        console.log('[BUFFERING] Timeout reached, forcing playback');
        console.log('[BUFFERING] isBuffering=false');
        setIsBuffering(false);
        if (isPlaying && audioRef.current && audioRef.current.paused) {
          audioRef.current.play().catch(err => {
            console.error('[MiniPlayer] Audio play error (timeout fallback):', err);
            useAudioPlayerStore.getState().pause();
          });
        }
      }, 5000);
    };
    const handleLoadedMetadata = () => console.log('[STEP 8] Audio loaded metadata:', {
      duration: audioRef.current?.duration,
      readyState: audioRef.current?.readyState,
      networkState: audioRef.current?.networkState
    });
    const handleCanPlay = () => console.log('[STEP 8] Audio can play');
    const handleCanPlayThrough = () => {
      console.log('[STEP 8] Audio can play through (fully buffered)');
      console.log('[BUFFERING] canplaythrough received');
      console.log('[BUFFERING] isBuffering=false');
      
      // Clear timeout since canplaythrough fired
      if (bufferingTimeoutRef.current) {
        window.clearTimeout(bufferingTimeoutRef.current);
        bufferingTimeoutRef.current = null;
      }
      
      setIsBuffering(false);
      // Start playback only when fully buffered
      if (isPlaying && audioRef.current && audioRef.current.paused) {
        console.log('[BUFFERING] Starting playback');
        audioRef.current.play().catch(err => {
          console.error('[MiniPlayer] Audio play error:', err);
          useAudioPlayerStore.getState().pause();
        });
      }
    };
    const handleProgress = () => {
      if (audioRef.current && audioRef.current.buffered && audioRef.current.buffered.length > 0) {
        const bufferedEnd = audioRef.current.buffered.end(0);
        const duration = audioRef.current.duration || 0;
        const bufferedPercent = (bufferedEnd / duration) * 100;
        console.log('[MiniPlayer] Buffering progress:', bufferedPercent.toFixed(1) + '%');
      }
    };
    const handleWaiting = () => {
      console.log('[MiniPlayer] Audio waiting for data (buffering)');
      // Don't pause - let the audio continue playing while buffering
    };
    const handlePlaying = () => {
      console.log('[MiniPlayer] Audio playing');
      useAudioPlayerStore.getState().resume();
    };
    const handleError = (e: Event) => {
      console.error('[STEP 8] Audio error:', {
        error: audioRef.current?.error,
        errorCode: audioRef.current?.error?.code,
        errorMessage: audioRef.current?.error?.message,
        networkState: audioRef.current?.networkState,
        readyState: audioRef.current?.readyState,
        currentSrc: audioRef.current?.currentSrc
      });
      useAudioPlayerStore.getState().pause();
    };

    audioRef.current.addEventListener('loadstart', handleLoadStart);
    audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
    audioRef.current.addEventListener('canplay', handleCanPlay);
    audioRef.current.addEventListener('canplaythrough', handleCanPlayThrough);
    audioRef.current.addEventListener('progress', handleProgress);
    audioRef.current.addEventListener('waiting', handleWaiting);
    audioRef.current.addEventListener('playing', handlePlaying);
    audioRef.current.addEventListener('error', handleError);

    // Don't play immediately - wait for canplaythrough
    // Playback will start in handleCanPlayThrough when fully buffered

    // Cleanup
    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('loadstart', handleLoadStart);
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.removeEventListener('canplay', handleCanPlay);
        audioRef.current.removeEventListener('canplaythrough', handleCanPlayThrough);
        audioRef.current.removeEventListener('progress', handleProgress);
        audioRef.current.removeEventListener('waiting', handleWaiting);
        audioRef.current.removeEventListener('playing', handlePlaying);
        audioRef.current.removeEventListener('error', handleError);
      }
      // Clear timeout on cleanup
      if (bufferingTimeoutRef.current) {
        window.clearTimeout(bufferingTimeoutRef.current);
        bufferingTimeoutRef.current = null;
      }
    };
  }, [currentTrack?.id, currentTrack?.audioAssetId, isPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      useAudioPlayerStore.getState().setCurrentTime(currentTime);
      if (duration && !isNaN(duration)) {
        useAudioPlayerStore.getState().setDuration(duration);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    seek(time);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolume(vol);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) return null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

  return (
    <>
      <style>{`
        .miniplayer-progress { display: none; }
        .miniplayer-volume { display: none; }
        .miniplayer-close { display: none; }
        @media (min-width: 640px) {
          .miniplayer-progress { display: flex; }
          .miniplayer-close { display: flex; }
        }
        @media (min-width: 768px) {
          .miniplayer-volume { display: block; }
        }
      `}</style>
      <AnimatePresence>
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: '#171717',
            borderTop: '1px solid #262626',
            padding: 'clamp(8px, 2vw, 12px) clamp(12px, 3vw, 16px)',
            zIndex: 1000,
            maxWidth: '100vw',
            overflow: 'hidden',
          }}
        >
          <audio
            ref={audioRef}
            src={currentTrack.audioAssetId && currentTrack.audioAssetId.trim().length > 0 ? currentTrack.audioAssetId : undefined}
            onTimeUpdate={handleTimeUpdate}
            onEnded={next}
            onWaiting={() => console.log('[MiniPlayer] Audio waiting/buffering')}
            onStalled={() => console.log('[MiniPlayer] Audio stalled')}
            onSuspend={() => console.log('[MiniPlayer] Audio suspended')}
            onAbort={() => console.log('[MiniPlayer] Audio aborted')}
            onError={(e) => console.error('[MiniPlayer] Audio error:', e)}
            preload="auto"
            style={{ display: 'none' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 16px)', maxWidth: '100%', margin: '0 auto' }}>
            {/* Track Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 2vw, 12px)', flex: 1, minWidth: 0 }}>
              {currentTrack.poster && (
                <img
                  src={currentTrack.poster}
                  alt={currentTrack.title}
                  style={{
                    width: 'clamp(36px, 10vw, 48px)',
                    height: 'clamp(36px, 10vw, 48px)',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
              )}
              <div style={{ minWidth: 0 }}>
                <h4 style={{ fontSize: 'clamp(12px, 3vw, 14px)', fontWeight: '600', color: '#fafafa', marginBottom: '2px', fontFamily: 'Inter, sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {currentTrack.title}
                </h4>
                <p style={{ fontSize: 'clamp(10px, 2.5vw, 12px)', color: '#9ca3af', fontFamily: 'Inter, sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {isBuffering ? 'Preparing Audio...' : currentTrack.category}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(4px, 1.5vw, 8px)', flexShrink: 0 }}>
              <button
                onClick={previous}
                style={{
                  padding: 'clamp(6px, 2vw, 8px)',
                  borderRadius: '50%',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#fafafa',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <SkipBack style={{ width: 'clamp(16px, 5vw, 20px)', height: 'clamp(16px, 5vw, 20px)' }} />
              </button>

              <button
                onClick={isPlaying ? pause : resume}
                disabled={isBuffering}
                style={{
                  padding: 'clamp(8px, 2.5vw, 12px)',
                  borderRadius: '50%',
                  backgroundColor: isBuffering ? '#262626' : '#a855f7',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#9333ea';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#a855f7';
                }}
              >
                {isPlaying ? (
                  <Pause style={{ width: 'clamp(18px, 5.5vw, 24px)', height: 'clamp(18px, 5.5vw, 24px)' }} />
                ) : isBuffering ? (
                  <Loader2 style={{ width: 'clamp(18px, 5.5vw, 24px)', height: 'clamp(18px, 5.5vw, 24px)', className: 'animate-spin' }} />
                ) : (
                  <Play style={{ width: 'clamp(18px, 5.5vw, 24px)', height: 'clamp(18px, 5.5vw, 24px)' }} />
                )}
              </button>

              <button
                onClick={next}
                style={{
                  padding: 'clamp(6px, 2vw, 8px)',
                  borderRadius: '50%',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#fafafa',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <SkipForward style={{ width: 'clamp(16px, 5vw, 20px)', height: 'clamp(16px, 5vw, 20px)' }} />
              </button>
            </div>

            {/* Progress - Hide on mobile */}
            <div className="miniplayer-progress" style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
              <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', whiteSpace: 'nowrap' }}>
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                style={{
                  flex: 1,
                  height: '4px',
                  borderRadius: '2px',
                  background: '#404040',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              />
              <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', whiteSpace: 'nowrap' }}>
                {formatTime(duration)}
              </span>
            </div>

            {/* Volume - Hide on mobile */}
            <div className="miniplayer-volume" style={{ position: 'relative' }}>
              <button
                onClick={() => setShowVolume(!showVolume)}
                style={{
                  padding: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#fafafa',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#262626';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Volume2 style={{ width: '20px', height: '20px' }} />
              </button>

              <AnimatePresence>
                {showVolume && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    style={{
                      position: 'absolute',
                      bottom: '100%',
                      right: 0,
                      marginBottom: '8px',
                      backgroundColor: '#262626',
                      border: '1px solid #404040',
                      borderRadius: '8px',
                      padding: '12px',
                      width: '120px',
                    }}
                  >
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      style={{
                        width: '100%',
                        height: '4px',
                        borderRadius: '2px',
                        background: '#404040',
                        outline: 'none',
                        cursor: 'pointer',
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Close - Hide on mobile */}
            <button
              className="miniplayer-close"
              onClick={() => {
                pause();
                useAudioPlayerStore.getState().reset();
              }}
              style={{
                padding: '8px',
                borderRadius: '50%',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#9ca3af',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#262626';
                e.currentTarget.style.color = '#fafafa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#9ca3af';
              }}
            >
              <X style={{ width: '20px', height: '20px' }} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
