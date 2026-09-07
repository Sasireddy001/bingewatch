// IGDB Provider implementation

import { IMediaProvider, IGDBGame, NormalizedMedia, MediaSearchResult } from './types';
import { MediaProvider } from '@/types/media';

const IGDB_API_URL = 'https://api.igdb.com/v4';
const IGDB_TOKEN_URL = 'https://id.twitch.tv/oauth2/token';

interface IGDBTokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

export class IGDBProvider implements IMediaProvider {
  name: MediaProvider = 'igdb';

  private clientId: string;
  private clientSecret: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.clientId = process.env.IGDB_CLIENT_ID || '';
    this.clientSecret = process.env.IGDB_CLIENT_SECRET || '';
    
    if (!this.clientId || !this.clientSecret) {
      console.warn('IGDB credentials not found. Provider will not function.');
    }
  }

  private async getAccessToken(): Promise<string> {
    // Check if we have a valid token
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    // Obtain new token
    if (!this.clientId || !this.clientSecret) {
      throw new Error('IGDB credentials not configured');
    }

    const response = await fetch(
      `${IGDB_TOKEN_URL}?client_id=${this.clientId}&client_secret=${this.clientSecret}&grant_type=client_credentials`,
      { method: 'POST' }
    );

    if (!response.ok) {
      throw new Error(`IGDB token request failed: ${response.status}`);
    }

    const data: IGDBTokenResponse = await response.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 minute before expiry

    return this.accessToken;
  }

  private async fetch<T>(endpoint: string, body?: string): Promise<T> {
    const token = await this.getAccessToken();

    const response = await fetch(`${IGDB_API_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Client-ID': this.clientId,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'text/plain',
      },
      body: body || '',
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error(`IGDB API error: ${response.status}`);
    }

    return response.json();
  }

  async search(query: string, type?: string): Promise<MediaSearchResult[]> {
    if (!this.clientId || !this.clientSecret) return [];
    if (type && type !== 'game') return [];

    const response = await this.fetch<{ results: IGDBGame[] }>(
      '/search',
      `search "${encodeURIComponent(query)}"; fields id,name,first_release_date,cover,rating; limit 5;`
    );

    const results: MediaSearchResult[] = [];

    response.results.forEach((game) => {
      results.push({
        id: `igdb-${game.id}`,
        title: game.name,
        year: game.first_release_date ? new Date(game.first_release_date * 1000).getFullYear() : 0,
        type: 'game',
        poster: game.cover?.url || '',
        provider: 'igdb',
        providerId: game.id,
        matchScore: this.calculateMatchScore(query, game.name),
      });
    });

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  async getDetails(id: string | number, type: string): Promise<NormalizedMedia> {
    if (!this.clientId || !this.clientSecret) {
      throw new Error('IGDB credentials not configured');
    }

    if (type !== 'game') {
      throw new Error(`IGDB only supports games, got: ${type}`);
    }

    const numericId = typeof id === 'string' ? parseInt(id.replace('igdb-', '')) : id;

    const response = await this.fetch<IGDBGame>(
      '/games',
      `fields name,summary,first_release_date,genres,platforms,involved_companies,rating,rating_count,cover,artworks; where id = ${numericId};`
    );

    return this.normalizeGame(response);
  }

  getImageUrl(path: string | null, size: 'small' | 'medium' | 'large' | 'original' = 'medium'): string {
    return path || '';
  }

  private normalizeGame(game: IGDBGame): NormalizedMedia {
    const developers = game.involved_companies
      ?.filter((ic) => ic.company?.developer)
      .map((ic) => ic.company?.name) || [];

    const publishers = game.involved_companies
      ?.filter((ic) => ic.company?.publisher)
      .map((ic) => ic.company?.name) || [];

    const platforms = game.platforms?.map((p) => p.name) || [];

    return {
      title: game.name,
      description: game.summary || '',
      releaseYear: game.first_release_date ? new Date(game.first_release_date * 1000).getFullYear() : 0,
      releaseDate: game.first_release_date ? new Date(game.first_release_date * 1000).toISOString() : undefined,
      genres: game.genres?.map((g) => g.name) || [],
      poster: game.cover?.url || '',
      banner: game.artworks?.[0]?.url || '',
      providerMetadata: {
        rating: game.rating,
        ratingCount: game.rating_count,
        popularity: undefined,
        releaseDate: game.first_release_date ? new Date(game.first_release_date * 1000).toISOString() : undefined,
        developers,
        publishers,
        platforms,
        genres: game.genres?.map((g) => g.name),
      },
    };
  }

  private calculateMatchScore(query: string, title: string): number {
    const queryLower = query.toLowerCase();
    const titleLower = title.toLowerCase();

    if (titleLower === queryLower) return 100;
    if (titleLower.startsWith(queryLower)) return 90;
    if (titleLower.includes(queryLower)) return 70;

    const queryWords = queryLower.split(' ');
    const titleWords = titleLower.split(' ');
    const matches = queryWords.filter((word) => titleWords.some((tw) => tw.includes(word)));
    
    return (matches.length / queryWords.length) * 50;
  }
}

export const igdbProvider = new IGDBProvider();
