import { create } from 'zustand';
import { MediaItem } from '@/types/media';

export interface PlayerState {
  currentTrack: MediaItem | null;
  queue: MediaItem[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: 'none' | 'all' | 'one';
}

export interface PlayerActions {
  playTrack: (track: MediaItem, queue?: MediaItem[]) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  previous: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  setRepeatMode: (mode: 'none' | 'all' | 'one') => void;
  addToQueue: (track: MediaItem) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  reset: () => void;
}

type AudioPlayerStore = PlayerState & PlayerActions;

export const useAudioPlayerStore = create<AudioPlayerStore>((set, get) => ({
  // Initial state
  currentTrack: null,
  queue: [],
  currentIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isMuted: false,
  isShuffle: false,
  repeatMode: 'none',

  // Actions
  playTrack: (track, queue) => {
    console.log('=== PLAY TRACK START ===');
    console.log('[AudioPlayerStore] playTrack called:', {
      trackId: track.id,
      trackTitle: track.title,
      audioAssetId: track.audioAssetId,
      hasAudioAssetId: 'audioAssetId' in track,
      queueProvided: !!queue,
      queueLength: queue?.length
    });

    const newQueue = queue || [track];
    const currentIndex = queue ? queue.findIndex(t => t.id === track.id) : 0;
    set({
      currentTrack: track,
      queue: newQueue,
      currentIndex,
      isPlaying: true,
      currentTime: 0,
    });

    console.log('[AudioPlayerStore] State updated:', {
      currentTrack: track.title,
      isPlaying: true,
      queueLength: newQueue.length,
      currentIndex
    });
    
    // Verify state after update
    setTimeout(() => {
      const state = get();
      console.log('[AudioPlayerStore] VERIFICATION - State after playTrack:', {
        currentTrack: state.currentTrack ? {
          id: state.currentTrack.id,
          title: state.currentTrack.title,
          audioAssetId: state.currentTrack.audioAssetId,
          hasAudioAssetId: state.currentTrack ? 'audioAssetId' in state.currentTrack : false,
        } : 'NULL',
        isPlaying: state.isPlaying,
      });
    }, 100);
  },

  pause: () => set({ isPlaying: false }),

  resume: () => set({ isPlaying: true }),

  next: () => {
    const { queue, currentIndex, repeatMode, isShuffle } = get();
    let nextIndex;

    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = (currentIndex + 1) % queue.length;
    }

    if (nextIndex === 0 && repeatMode === 'none' && currentIndex !== 0) {
      // End of queue, don't play next
      set({ isPlaying: false });
      return;
    }

    set({
      currentTrack: queue[nextIndex],
      currentIndex: nextIndex,
      isPlaying: true,
      currentTime: 0,
    });
  },

  previous: () => {
    const { queue, currentIndex, currentTime } = get();
    const previousIndex = currentIndex === 0 ? queue.length - 1 : currentIndex - 1;

    // If more than 3 seconds into the track, restart it
    if (currentTime > 3) {
      set({ currentTime: 0 });
      return;
    }

    set({
      currentTrack: queue[previousIndex],
      currentIndex: previousIndex,
      isPlaying: true,
      currentTime: 0,
    });
  },

  seek: (time) => set({ currentTime: time }),

  setVolume: (volume) => set({ volume, isMuted: volume === 0 }),

  toggleMute: () => {
    const { volume, isMuted } = get();
    if (isMuted) {
      set({ isMuted: false, volume: 1 });
    } else {
      set({ isMuted: true, volume: 0 });
    }
  },

  toggleShuffle: () => set((state) => ({ isShuffle: !state.isShuffle })),

  setRepeatMode: (mode) => set({ repeatMode: mode }),

  addToQueue: (track) => set((state) => ({ queue: [...state.queue, track] })),

  removeFromQueue: (index) => set((state) => {
    const newQueue = state.queue.filter((_, i) => i !== index);
    return { queue: newQueue };
  }),

  clearQueue: () => set({ queue: [], currentIndex: 0 }),

  setCurrentTime: (time) => set({ currentTime: time }),

  setDuration: (duration) => set({ duration }),

  reset: () => set({
    currentTrack: null,
    queue: [],
    currentIndex: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
  }),
}));
