export type MediaType = 'movie' | 'anime' | 'series' | 'game' | 'music';

export type MediaStatus = 'watching' | 'playing' | 'completed' | 'planned' | 'dropped';

export type RecommendationType = 'hidden_gem' | 'must_watch' | 'must_play' | 'masterpiece' | 'recommended';

export type MediaProvider = 'tmdb' | 'anilist' | 'igdb' | 'musicbrainz' | 'manual';

export interface ExternalProvider {
  provider: MediaProvider;
  id: string | number;
  url?: string;
}

export interface ProviderMetadata {
  rating?: number;
  ratingCount?: number;
  popularity?: number;
  releaseDate?: string;
  firstAirDate?: string;
  lastAirDate?: string;
  endDate?: string;
  runtime?: number;
  episodes?: number;
  seasons?: number;
  format?: string;
  status?: string;
  networks?: string[];
  studios?: string[];
  developers?: string[];
  publishers?: string[];
  platforms?: string[];
  genres?: string[];
}

export interface MediaItem {
  id: string;
  slug?: string; // NEW - for future API integration
  title: string;
  originalTitle?: string; // NEW
  alternativeTitles?: string[]; // NEW
  description: string;
  type: MediaType;
  category: string;
  genres: string[];
  poster: string;
  posterSmall?: string; // NEW
  banner: string;
  logo?: string; // NEW
  artistImage?: string; // NEW - for music artist images
  albumImage?: string; // NEW - for music album images
  directorImage?: string; // NEW - for movie director images
  studioImage?: string; // NEW - for anime studio images
  networkImage?: string; // NEW - for series network images
  releaseYear: number;
  releaseDate?: string; // NEW
  status: MediaStatus;
  
  // External provider data (NEW)
  external?: ExternalProvider;
  providerMetadata?: ProviderMetadata;
  
  // Personal data
  personalRating?: number;
  personalReview?: string;
  whyItMattered?: string;
  isFavorite: boolean;
  recommendation?: RecommendationType;
  runtime?: number;
  platform?: string;
  language?: string;
  tags: string[];
  collections: string[];
  watchHistory: WatchHistoryEntry[];
  
  // NEW - for future API integration
  isMasterpiece?: boolean;
  isFeatured?: boolean;
  
  // Audio asset reference (for music tracks)
  audioAssetId?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface WatchHistoryEntry {
  date: Date;
  action: 'started' | 'completed' | 'paused' | 'resumed';
  notes?: string;
}

export interface Collection {
  id: string;
  slug?: string; // NEW
  name: string;
  description?: string;
  color: string;
  icon?: string;
  itemIds?: string[]; // NEW
  createdAt: Date;
  updatedAt?: Date; // NEW
}

export type AudioAssetStatus = 'uploading' | 'ready' | 'failed' | 'archived';

export interface AudioAsset {
  id: string;
  trackId: string;
  storageProvider: 'supabase' | 'vercel-blob';
  storageKey: string;
  publicUrl: string;
  downloadUrl?: string; // For private stores
  mimeType: string;
  fileSize: number;
  duration: number; // in seconds
  originalFileName: string;
  uploadedAt: Date;
  updatedAt: Date;
  status: AudioAssetStatus;
}

export interface Statistics {
  totalMovies: number;
  totalAnime: number;
  totalSeries: number;
  totalGames: number;
  estimatedWatchTime: number; // hours
  estimatedPlayTime: number; // hours
  favoriteGenres: { genre: string; count: number }[];
  highestRated: MediaItem;
  yearlyActivity: { year: number; count: number }[];
  mostConsumedCategory: MediaType;
}
