// Provider interfaces and abstractions

import { MediaProvider, ProviderMetadata } from '@/types/media';

export interface TMDBMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  release_date: string;
  genres: Array<{ id: number; name: string }>;
  runtime: number;
  vote_average: number;
  vote_count: number;
  poster_path: string;
  backdrop_path: string;
  status: string;
}

export interface TMDBTV {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  first_air_date: string;
  last_air_date: string;
  genres: Array<{ id: number; name: string }>;
  number_of_seasons: number;
  number_of_episodes: number;
  vote_average: number;
  vote_count: number;
  poster_path: string;
  backdrop_path: string;
  status: string;
  networks: Array<{ id: number; name: string }>;
}

export interface AniListAnime {
  id: number;
  title: {
    romaji: string;
    english: string;
    native: string;
  };
  description: string;
  season: string;
  seasonYear: number;
  format: string;
  status: string;
  episodes: number;
  duration: number;
  averageScore: number;
  genres: Array<{ id: number; name: string }>;
  studios: Array<{ id: number; name: string }>;
  coverImage: {
    large: string;
    medium: string;
    color: string;
  };
  bannerImage: string;
}

export interface IGDBGame {
  id: number;
  name: string;
  summary: string;
  first_release_date: number;
  genres: Array<{ id: number; name: string }>;
  platforms: Array<{ id: number; name: string }>;
  involved_companies: Array<{
    id: number;
    company: {
      id: number;
      name: string;
      developer: boolean;
      publisher: boolean;
    };
  }>;
  rating: number;
  rating_count: number;
  cover: {
    id: number;
    image_id: string;
    url: string;
  };
  artworks: Array<{
    id: number;
    image_id: string;
    url: string;
  }>;
}

export interface NormalizedMedia {
  title: string;
  originalTitle?: string;
  alternativeTitles?: string[];
  description: string;
  releaseYear: number;
  releaseDate?: string;
  genres: string[];
  poster: string;
  posterSmall?: string;
  banner: string;
  logo?: string;
  providerMetadata: ProviderMetadata;
}

export interface MediaSearchResult {
  id: string;
  title: string;
  year: number;
  type: 'movie' | 'anime' | 'series' | 'game';
  poster: string;
  provider: MediaProvider;
  providerId: string | number;
  matchScore: number;
}

export interface IMediaProvider {
  name: MediaProvider;
  search(query: string, type?: string): Promise<MediaSearchResult[]>;
  getDetails(id: string | number, type: string): Promise<NormalizedMedia>;
  getImageUrl(path: string, size?: 'small' | 'medium' | 'large' | 'original'): string;
}
