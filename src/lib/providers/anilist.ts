// AniList Provider implementation

import { IMediaProvider, AniListAnime, NormalizedMedia, MediaSearchResult } from './types';
import { MediaProvider } from '@/types/media';

const ANILIST_API_URL = 'https://graphql.anilist.co';

export class AniListProvider implements IMediaProvider {
  name: MediaProvider = 'anilist';

  async search(query: string, type?: string): Promise<MediaSearchResult[]> {
    if (type && type !== 'anime') return [];

    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query ($search: String) {
            Page(perPage: 5) {
              search(search: $search, type: ANIME) {
                id
                title { romaji english native }
                seasonYear
                format
                episodes
                coverImage { large medium }
                averageScore
              }
            }
          }
        `,
        variables: { search: query },
      }),
      next: { revalidate: 3600 },
    });

    const data = await response.json();
    const results: MediaSearchResult[] = [];

    if (data.data?.Page?.search) {
      data.data.Page.search.forEach((anime: any) => {
        results.push({
          id: `anilist-${anime.id}`,
          title: anime.title.romaji || anime.title.english || anime.title.native,
          year: anime.seasonYear || 0,
          type: 'anime',
          poster: anime.coverImage.large || anime.coverImage.medium,
          provider: 'anilist',
          providerId: anime.id,
          matchScore: this.calculateMatchScore(query, anime.title.romaji),
        });
      });
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  async getDetails(id: string | number, type: string): Promise<NormalizedMedia> {
    if (type !== 'anime') {
      throw new Error(`AniList only supports anime, got: ${type}`);
    }

    const numericId = typeof id === 'string' ? parseInt(id.replace('anilist-', '')) : id;

    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `
          query ($id: Int) {
            Media(id: $id) {
              id
              title { romaji english native }
              description
              season
              seasonYear
              format
              status
              episodes
              duration
              averageScore
              genres { name }
              studios { name }
              coverImage { large medium color }
              bannerImage
            }
          }
        `,
        variables: { id: numericId },
      }),
      next: { revalidate: 3600 },
    });

    const data = await response.json();
    const anime = data.data?.Media;

    if (!anime) {
      throw new Error(`Anime not found: ${id}`);
    }

    return this.normalizeAnime(anime);
  }

  getImageUrl(path: string | null, size: 'small' | 'medium' | 'large' | 'original' = 'medium'): string {
    return path || '';
  }

  private normalizeAnime(anime: AniListAnime): NormalizedMedia {
    return {
      title: anime.title.romaji || anime.title.english || anime.title.native,
      originalTitle: anime.title.native,
      description: anime.description || '',
      releaseYear: anime.seasonYear || 0,
      genres: anime.genres.map((g: any) => g.name),
      poster: anime.coverImage.large || anime.coverImage.medium,
      posterSmall: anime.coverImage.medium,
      banner: anime.bannerImage || '',
      providerMetadata: {
        rating: anime.averageScore,
        ratingCount: undefined,
        popularity: undefined,
        releaseDate: undefined,
        episodes: anime.episodes,
        format: anime.format,
        status: anime.status,
        studios: anime.studios.map((s: any) => s.name),
        genres: anime.genres.map((g: any) => g.name),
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

export const anilistProvider = new AniListProvider();
