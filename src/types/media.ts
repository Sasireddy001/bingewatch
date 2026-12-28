export type MediaType = 'movie' | 'anime' | 'series' | 'game' | 'music';

export type MediaStatus = 'watching' | 'playing' | 'completed' | 'planned' | 'dropped';

export type RecommendationType = 'hidden_gem' | 'must_watch' | 'must_play' | 'masterpiece' | 'recommended';

export type MediaProvider = 'tmdb' | 'anilist' | 'igdb' | 'musicbrainz' | 'manual';

// Music-specific types
export type AlbumType = 'album' | 'single' | 'ep' | 'compilation' | 'live' | 'remix' | 'soundtrack';

export interface ExternalMusicLink {
  provider: 'spotify' | 'apple-music' | 'youtube-music' | 'youtube' | 'amazon-music' | 'deezer' | 'tidal' | 'soundcloud';
  url: string;
  label?: string;
}

export interface MusicArtist {
  id: string;
  slug: string;
  name: string;
  image: string;
  biography?: string;
  genres: string[];
  languages: string[];
  country?: string;
  activeYears?: string;
  externalIds?: {
    musicbrainz?: string;
    spotify?: string;
    appleMusic?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface MusicAlbum {
  id: string;
  slug: string;
  title: string;
  artistId: string;
  artistName: string;
  artwork: string;
  releaseDate?: string;
  releaseYear: number;
  albumType: AlbumType;
  genres: string[];
  language: string;
  description?: string;
  trackCount: number;
  externalIds?: {
    musicbrainz?: string;
    spotify?: string;
    appleMusic?: string;
  };
  externalLinks?: ExternalMusicLink[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MusicSong {
  id: string;
  slug: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId?: string;
  albumName?: string;
  artwork: string;
  releaseDate?: string;
  releaseYear: number;
  duration?: number; // in seconds
  trackNumber?: number;
  discNumber?: number;
  language: string;
  genre: string;
  explicit?: boolean;
  description?: string;
  externalIds?: {
    musicbrainz?: string;
    spotify?: string;
    appleMusic?: string;
  };
  externalLinks?: ExternalMusicLink[];
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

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
  
  // Curated metadata (NEW - Archive Builder)
  masterpieceScore?: number;
  rewatchValue?: number;
  endingQuality?: number;
  soundtrackQuality?: number;
  emotionalImpact?: number;
  visualQuality?: number;
  storytellingQuality?: number;
  archiveReason?: string;
  favoriteCharacter?: string;
  favoriteScene?: string;
  memorableQuotes?: string[];
  archiveStatus?: 'Masterpiece' | 'Excellent' | 'Good' | 'Average';
  archivePriority?: 1 | 2 | 3 | 4 | 5;
  
  // Audio asset reference (for music tracks - DEPRECATED for catalog use)
  audioAssetId?: string;
  
  // Music-specific fields for catalog use
  artistId?: string;
  artistName?: string;
  albumId?: string;
  albumName?: string;
  trackNumber?: number;
  duration?: number;
  externalMusicLinks?: ExternalMusicLink[];
  
  // Movie/Series/Anime-specific fields for catalog use
  director?: string;
  creator?: string; // For anime creators
  numberOfSeasons?: number; // For series
  numberOfEpisodes?: number; // For series and anime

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
  storageProvider: 'vercel-blob';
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
