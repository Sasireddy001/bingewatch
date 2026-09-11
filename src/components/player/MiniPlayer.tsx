'use client';

import { useAudioPlayerStore } from '@/store/audioPlayerStore';
import { Play, Pause, SkipForward, SkipBack, Volume2, X } from 'lucide-react';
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

  // Log when component mounts
  useEffect(() => {
    console.log('[AUDIO] MiniPlayer component mounted');
    return () => {
      console.log('[AUDIO] MiniPlayer component unmounted');
    };
  }, []);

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

    console.log('=== AUDIO ELEMENT STATE CHANGE ===');
    console.log('[AUDIO] Track ID:', currentTrack.id);
    console.log('[AUDIO] Track title:', currentTrack.title);
    console.log('[AUDIO] Audio URL:', audioUrl);
    console.log('[AUDIO] Has valid audio:', hasValidAudio);
    console.log('[AUDIO] Is playing:', isPlaying);
    console.log('[AUDIO] Has audioAssetId:', 'audioAssetId' in currentTrack);
    console.log('[AUDIO] Current src:', audioRef.current.src);
    console.log('[AUDIO] Current currentTime:', audioRef.current.currentTime);

    if (!hasValidAudio) {
      console.warn('[AUDIO] No valid audio URL for track:', currentTrack.title);
      // Clear the audio src to prevent empty string error
      audioRef.current.src = '';
      audioRef.current.load();
      useAudioPlayerStore.getState().pause();
      return;
    }

    console.log('[AUDIO] Setting audio.src to:', audioUrl);
    audioRef.current.src = audioUrl;
    console.log('[AUDIO] Audio src set, currentSrc:', audioRef.current.src);
    
    // Configure audio for better streaming quality
    audioRef.current.preload = 'auto';
    audioRef.current.crossOrigin = 'anonymous';
    
    audioRef.current.load();

    console.log('[STEP 6] Audio loaded, currentSrc:', audioRef.current.currentSrc);

    // Add event listeners for debugging
    const handleLoadStart = () => console.log('[AUDIO] loadstart');
    const handleLoadedMetadata = () => console.log('[AUDIO] loadedmetadata');
    const handleCanPlay = () => console.log('[AUDIO] canplay');
    const handleCanPlayThrough = () => console.log('[AUDIO] canplaythrough');
    const handleProgress = () => {
      if (audioRef.current && audioRef.current.buffered && audioRef.current.buffered.length > 0) {
        const bufferedEnd = audioRef.current.buffered.end(0);
        const duration = audioRef.current.duration || 0;
        const currentTime = audioRef.current.currentTime;
        const bufferedPercent = (bufferedEnd / duration) * 100;
        const remainingBuffer = bufferedEnd - currentTime;
        
        // Only log when buffer is low (less than 5 seconds remaining)
        if (remainingBuffer > 0 && remainingBuffer < 5) {
          console.log('[AUDIO] progress - LOW BUFFER:', {
            currentTime: currentTime.toFixed(2),
            duration: duration.toFixed(2),
            bufferedEnd: bufferedEnd.toFixed(2),
            bufferedPercent: bufferedPercent.toFixed(1) + '%',
            remainingBuffer: remainingBuffer.toFixed(2) + 's',
          });
        }
      }
    };
    const handleWaiting = () => {
      if (audioRef.current) {
        const currentTime = audioRef.current.currentTime;
        const duration = audioRef.current.duration;
        const buffered = audioRef.current.buffered;
        const readyState = audioRef.current.readyState;
        const networkState = audioRef.current.networkState;
        
        let bufferedEnd = 0;
        let remainingBuffer = 0;
        if (buffered && buffered.length > 0) {
          bufferedEnd = buffered.end(buffered.length - 1);
          remainingBuffer = bufferedEnd - currentTime;
        }
        
        console.log('[AUDIO] waiting - DIAGNOSTICS:', {
          currentTime: currentTime.toFixed(2),
          duration: duration ? duration.toFixed(2) : 'N/A',
          bufferedEnd: bufferedEnd.toFixed(2),
          remainingBuffer: remainingBuffer.toFixed(2),
          readyState: readyState,
          networkState: networkState,
          readyStateMeaning: readyState === 0 ? 'HAVE_NOTHING' : readyState === 1 ? 'HAVE_METADATA' : readyState === 2 ? 'HAVE_CURRENT_DATA' : readyState === 3 ? 'HAVE_FUTURE_DATA' : readyState === 4 ? 'HAVE_ENOUGH_DATA' : 'UNKNOWN',
          networkStateMeaning: networkState === 0 ? 'NETWORK_EMPTY' : networkState === 1 ? 'NETWORK_IDLE' : networkState === 2 ? 'NETWORK_LOADING' : networkState === 3 ? 'NETWORK_NO_SOURCE' : 'UNKNOWN',
        });
      }
    };
    const handlePlaying = () => console.log('[AUDIO] playing');
    const handleError = (e: Event) => {
      console.error('[AUDIO] error:', {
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

    console.log('[AUDIO] Adding event listeners');

    if (isPlaying) {
      console.log('[AUDIO] Calling audio.play()');
      audioRef.current.play().catch(err => {
        console.error('[AUDIO] play error:', err);
        useAudioPlayerStore.getState().pause();
      });
    } else {
      console.log('[AUDIO] Not calling play() - isPlaying is false');
    }

    // Cleanup
    return () => {
      console.log('[AUDIO] Cleanup - Removing event listeners');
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
                  {currentTrack.category}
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
                style={{
                  padding: 'clamp(8px, 2.5vw, 12px)',
                  borderRadius: '50%',
                  backgroundColor: '#a855f7',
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
