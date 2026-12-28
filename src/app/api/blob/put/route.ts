import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    const access = searchParams.get('access') || 'public';
    const allowOverwrite = searchParams.get('allowOverwrite') !== 'false'; // default to true

    // Get token from header first, then fall back to query param, then env var
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') ||
                  searchParams.get('token') ||
                  process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN ||
                  process.env.BLOB_READ_WRITE_TOKEN ||
                  '';

    if (!key) {
      return NextResponse.json({ error: 'No key provided' }, { status: 400 });
    }

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 400 });
    }

    const body = await request.arrayBuffer();
    const blob = new Blob([body]);

    const result = await put(key, blob, {
      access: access as 'public' | 'private',
      addRandomSuffix: false,
      allowOverwrite,
      token,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('[API Blob Put] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to put blob' },
      { status: 500 }
    );
  }
}
