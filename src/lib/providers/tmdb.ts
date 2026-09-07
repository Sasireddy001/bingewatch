// TMDB Provider implementation

import { IMediaProvider, TMDBMovie, TMDBTV, NormalizedMedia, MediaSearchResult } from './types';
import { MediaProvider, ProviderMetadata } from '@/types/media';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export class TMDBProvider implements IMediaProvider {
  name: MediaProvider = 'tmdb';

  private apiKey: string;

  constructor() {
    this.apiKey = process.env.TMDB_API_KEY || '';
    if (!this.apiKey) {
      console.warn('TMDB API key not found. Provider will not function.');
    }
  }

  private async fetch<T>(endpoint: string): Promise<T> {
    if (!this.apiKey) {
      throw new Error('TMDB API key not configured');
    }

    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
    url.searchParams.append('api_key', this.apiKey);

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }

    return response.json();
  }

  async search(query: string, type?: string): Promise<MediaSearchResult[]> {
    if (!this.apiKey) return [];

    const results: MediaSearchResult[] = [];

    // Search movies
    if (!type || type === 'movie') {
      const movieData = await this.fetch<{ results: TMDBMovie[] }>(
        `/search/movie?query=${encodeURIComponent(query)}`
      );

      movieData.results.slice(0, 5).forEach((movie) => {
        results.push({
          id: `tmdb-movie-${movie.id}`,
          title: movie.title,
          year: movie.release_date ? new Date(movie.release_date).getFullYear() : 0,
          type: 'movie',
          poster: this.getImageUrl(movie.poster_path, 'medium'),
          provider: 'tmdb',
          providerId: movie.id,
          matchScore: this.calculateMatchScore(query, movie.title),
        });
      });
    }

    // Search TV series
    if (!type || type === 'series') {
      const tvData = await this.fetch<{ results: TMDBTV[] }>(
        `/search/tv?query=${encodeURIComponent(query)}`
      );

      tvData.results.slice(0, 5).forEach((show) => {
        results.push({
          id: `tmdb-tv-${show.id}`,
          title: show.name,
          year: show.first_air_date ? new Date(show.first_air_date).getFullYear() : 0,
          type: 'series',
          poster: this.getImageUrl(show.poster_path, 'medium'),
          provider: 'tmdb',
          providerId: show.id,
          matchScore: this.calculateMatchScore(query, show.name),
        });
      });
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  async getDetails(id: string | number, type: string): Promise<NormalizedMedia> {
    if (!this.apiKey) {
      throw new Error('TMDB API key not configured');
    }

    const numericId = typeof id === 'string' ? parseInt(id) : id;

    if (type === 'movie') {
      const movie = await this.fetch<TMDBMovie>(`/movie/${numericId}`);
      return this.normalizeMovie(movie);
    } else if (type === 'series') {
      const tv = await this.fetch<TMDBTV>(`/tv/${numericId}`);
      return this.normalizeTV(tv);
    }

    throw new Error(`Unsupported TMDB type: ${type}`);
  }

  getImageUrl(path: string | null, size: 'small' | 'medium' | 'large' | 'original' = 'medium'): string {
    if (!path) return '';

    const sizeMap = {
      small: 'w185',
      medium: 'w500',
      large: 'w780',
      original: 'original',
    };

    return `${TMDB_IMAGE_BASE}/${sizeMap[size]}${path}`;
  }

  private normalizeMovie(movie: TMDBMovie): NormalizedMedia {
    return {
      title: movie.title,
      originalTitle: movie.original_title,
      description: movie.overview || '',
      releaseYear: movie.release_date ? new Date(movie.release_date).getFullYear() : 0,
      releaseDate: movie.release_date,
      genres: movie.genres.map((g) => g.name),
      poster: this.getImageUrl(movie.poster_path, 'large'),
      posterSmall: this.getImageUrl(movie.poster_path, 'small'),
      banner: this.getImageUrl(movie.backdrop_path, 'original'),
      providerMetadata: {
        rating: movie.vote_average,
        ratingCount: movie.vote_count,
        popularity: undefined,
        releaseDate: movie.release_date,
        runtime: movie.runtime,
        status: movie.status,
        genres: movie.genres.map((g) => g.name),
      },
    };
  }

  private normalizeTV(tv: TMDBTV): NormalizedMedia {
    return {
      title: tv.name,
      originalTitle: tv.original_name,
      description: tv.overview || '',
      releaseYear: tv.first_air_date ? new Date(tv.first_air_date).getFullYear() : 0,
      releaseDate: tv.first_air_date,
      genres: tv.genres.map((g) => g.name),
      poster: this.getImageUrl(tv.poster_path, 'large'),
      posterSmall: this.getImageUrl(tv.poster_path, 'small'),
      banner: this.getImageUrl(tv.backdrop_path, 'original'),
      providerMetadata: {
        rating: tv.vote_average,
        ratingCount: tv.vote_count,
        popularity: undefined,
        firstAirDate: tv.first_air_date,
        lastAirDate: tv.last_air_date,
        endDate: undefined,
        episodes: tv.number_of_episodes,
        seasons: tv.number_of_seasons,
        status: tv.status,
        networks: tv.networks.map((n) => n.name),
        genres: tv.genres.map((g) => g.name),
      },
    };
  }

  private calculateMatchScore(query: string, title: string): number {
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();

    if (titleLower === queryLower) return 100;
    if (titleLower.startsWith(queryLower)) return 90;
    if (titleLower.includes(queryLower)) return 70;

    // Check word boundaries
    const queryWords = queryLower.split(' ');
    const titleWords = titleLower.split(' ');
    const matches = queryWords.filter((word) => titleWords.some((tw) => tw.includes(word)));
    
    return (matches.length / queryWords.length) * 50;
  }
}

export const tmdbProvider = new TMDBProvider();
