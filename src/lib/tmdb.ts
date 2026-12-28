const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  runtime: number;
  genres: Array<{ id: number; name: string }>;
  vote_average: number;
  original_language?: string;
  popularity?: number;
}

export interface TMDBTV {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  first_air_date: string;
  genres: Array<{ id: number; name: string }>;
  vote_average: number;
  episode_run_time: number[];
  original_language?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
}

export async function searchTMDB(query: string, type: 'movie' | 'tv' = 'movie') {
  try {
    const response = await fetch(
      `/api/external/tmdb-search?query=${encodeURIComponent(query)}&type=${type}`
    );
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('TMDB search error:', error);
    return [];
  }
}

export async function getTMDBMovie(id: number) {
  try {
    const response = await fetch(`/api/external/tmdb-movie?id=${id}`);
    const data = await response.json();
    return data as TMDBMovie;
  } catch (error) {
    console.error('TMDB movie fetch error:', error);
    return null;
  }
}

export async function getTMDBTV(id: number) {
  try {
    const response = await fetch(`/api/external/tmdb-tv?id=${id}`);
    const data = await response.json();
    return data as TMDBTV;
  } catch (error) {
    console.error('TMDB TV fetch error:', error);
    return null;
  }
}

export function getTMDBPosterUrl(path: string | null, size: string = 'w500') {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getTMDBBackdropUrl(path: string | null, size: string = 'w1280') {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
