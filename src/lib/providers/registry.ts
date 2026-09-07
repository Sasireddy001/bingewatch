// Unified provider registry

import { IMediaProvider, MediaSearchResult, NormalizedMedia } from './types';
import { MediaProvider } from '@/types/media';
import { tmdbProvider } from './tmdb';
import { anilistProvider } from './anilist';
import { igdbProvider } from './igdb';

class ProviderRegistry {
  private providers: Map<MediaProvider, IMediaProvider> = new Map();

  constructor() {
    this.providers.set('tmdb', tmdbProvider);
    this.providers.set('anilist', anilistProvider);
    this.providers.set('igdb', igdbProvider);
  }

  getProvider(provider: MediaProvider): IMediaProvider {
    const providerInstance = this.providers.get(provider);
    if (!providerInstance) {
      throw new Error(`Provider not found: ${provider}`);
    }
    return providerInstance;
  }

  async searchAll(query: string, type?: string): Promise<MediaSearchResult[]> {
    const results: MediaSearchResult[] = [];

    for (const [providerName, provider] of this.providers) {
      try {
        const providerResults = await provider.search(query, type);
        results.push(...providerResults);
      } catch (error) {
        console.warn(`Search failed for ${providerName}:`, error);
      }
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  async getDetails(provider: MediaProvider, id: string | number, type: string): Promise<NormalizedMedia> {
    const providerInstance = this.getProvider(provider);
    return providerInstance.getDetails(id, type);
  }
}

export const providerRegistry = new ProviderRegistry();
