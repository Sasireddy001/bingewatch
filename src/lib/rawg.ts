const RAWG_BASE_URL = 'https://api.rawg.io/api/games';
const RAWG_API_KEY = process.env.NEXT_PUBLIC_RAWG_API_KEY || '';

export interface RAWGGame {
  id: number;
  name: string;
  description_raw: string;
  background_image: string;
  released: string;
  metacritic: number;
  genres: Array<{ id: number; name: string; slug: string }>;
  developers: Array<{ id: number; name: string; slug: string }>;
  publishers: Array<{ id: number; name: string; slug: string }>;
  platforms: Array<{ id: number; name: string; slug: string }>;
  playtime: number;
  rating?: number;
}

export async function searchRAWG(query: string) {
  try {
    const url = `${RAWG_BASE_URL}?search=${encodeURIComponent(query)}&key=${RAWG_API_KEY}&page_size=10`;
    const response = await fetch(url);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('RAWG search error:', error);
    return [];
  }
}

export async function getRAWGGame(id: number) {
  try {
    const url = `${RAWG_BASE_URL}/${id}?key=${RAWG_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    return data as RAWGGame;
  } catch (error) {
    console.error('RAWG game fetch error:', error);
    return null;
  }
}

export function getRAWGPosterUrl(game: RAWGGame | null) {
  if (!game) return '';
  return game.background_image || '';
}

export function getRAWGDevelopers(game: RAWGGame | null): string {
  if (!game || !game.developers) return '';
  return game.developers.map((d) => d.name).join(', ');
}

export function getRAWGPublishers(game: RAWGGame | null): string {
  if (!game || !game.publishers) return '';
  return game.publishers.map((p) => p.name).join(', ');
}

export function getRAWGPlatforms(game: RAWGGame | null): string {
  if (!game || !game.platforms) return '';
  return game.platforms.map((p) => p.name).join(', ');
}
