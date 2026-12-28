import { NextRequest, NextResponse } from 'next/server';

const TMDB_API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY || process.env.TMDB_API_KEY || '';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');
    const type = searchParams.get('type') || 'movie';

    if (!query) {
      return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    if (!TMDB_API_KEY) {
      return NextResponse.json({ error: 'TMDB API key not configured' }, { status: 500 });
    }

    const response = await fetch(
      `${TMDB_BASE_URL}/search/${type}?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }

    const data = await response.json();

    // Filter results to ensure they match the correct media type
    // TMDB sometimes returns movies in TV search results (e.g., "Game of Thrones: Last Watch")
    // The search/tv endpoint should only return TV shows, but we filter to be safe
    if (data.results && type === 'tv') {
      data.results = data.results.filter((item: any) => {
        // Filter out movies and keep only TV shows
        return item.media_type !== 'movie';
      });
    } else if (data.results && type === 'movie') {
      data.results = data.results.filter((item: any) => {
        // Filter out TV shows and keep only movies
        return item.media_type !== 'tv';
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('TMDB search API error:', error);
    return NextResponse.json({ error: 'Failed to search TMDB' }, { status: 500 });
  }
}
