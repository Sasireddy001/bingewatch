import { NextRequest, NextResponse } from 'next/server';
import { providerRegistry } from '@/lib/providers/registry';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const provider = searchParams.get('provider') as 'tmdb' | 'anilist' | 'igdb' | undefined;
  const id = searchParams.get('id');
  const type = searchParams.get('type');

  if (!provider || !id || !type) {
    return NextResponse.json(
      { error: 'Missing required parameters: provider, id, type' },
      { status: 400 }
    );
  }

  try {
    const details = await providerRegistry.getDetails(provider, id, type);
    return NextResponse.json({ details });
  } catch (error) {
    console.error('Details fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch details' }, { status: 500 });
  }
}
