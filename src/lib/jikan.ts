const JIKAN_BASE_URL = 'https://api.jikan.moe/v4';

export interface JikanAnime {
  mal_id: number;
  title: string;
  synopsis: string;
  images: {
    jpg: {
      image_url: string;
      large_image_url: string;
      small_image_url: string;
    };
    webp: {
      image_url: string;
      large_image_url: string;
      small_image_url: string;
    };
  };
  genres: Array<{ mal_id: number; name: string; type: string; url: string }>;
  year: number;
  episodes: number;
  duration: string;
  score: number;
  studios: Array<{ mal_id: number; name: string; type: string; url: string }>;
  origin?: string;
  status?: string;
}

export async function searchJikan(query: string) {
  try {
    const response = await fetch(
      `${JIKAN_BASE_URL}/anime?q=${encodeURIComponent(query)}&limit=10`
    );
    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Jikan search error:', error);
    return [];
  }
}

export async function getJikanAnime(id: number) {
  try {
    const response = await fetch(`${JIKAN_BASE_URL}/anime/${id}/full`);
    const data = await response.json();
    return data.data as JikanAnime;
  } catch (error) {
    console.error('Jikan anime fetch error:', error);
    return null;
  }
}

export function getJikanPosterUrl(anime: JikanAnime | null, size: 'small' | 'large' = 'large') {
  if (!anime) return '';
  const key = size === 'large' ? 'large_image_url' : 'image_url';
  return anime.images.jpg[key] || anime.images.webp[key] || '';
}

export function parseJikanDuration(duration: string): number {
  if (!duration) return 0;
  
  const hourMatch = duration.match(/(\d+)\s*hr/);
  const minMatch = duration.match(/(\d+)\s*min/);
  
  const hours = hourMatch ? parseInt(hourMatch[1]) : 0;
  const minutes = minMatch ? parseInt(minMatch[1]) : 0;
  
  return (hours * 60) + minutes;
}
