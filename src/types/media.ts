export type MediaType = 'movie' | 'anime' | 'series' | 'game';

export type MediaStatus = 'watching' | 'playing' | 'completed' | 'planned' | 'dropped';

export type RecommendationType = 'hidden_gem' | 'must_watch' | 'must_play' | 'masterpiece' | 'recommended';

export interface MediaItem {
  id: string;
  title: string;
  description: string;
  type: MediaType;
  category: string;
  genres: string[];
  poster: string;
  banner: string;
  releaseYear: number;
  status: MediaStatus;
  personalRating?: number;
  personalReview?: string;
  whyItMattered?: string;
  isFavorite: boolean;
  recommendation?: RecommendationType;
  runtime?: number;
  platform?: string;
  tags: string[];
  collections: string[];
  watchHistory: WatchHistoryEntry[];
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
  name: string;
  description?: string;
  color: string;
  icon?: string;
  createdAt: Date;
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
