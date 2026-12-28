import { NextRequest, NextResponse } from 'next/server';
import { list } from '@vercel/blob';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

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

    // List the specific blob
    const { blobs } = await list({ prefix: key, token });

    if (blobs.length === 0) {
      return NextResponse.json({ error: 'Blob not found' }, { status: 404 });
    }

    const blob = blobs[0];

    // Fetch the blob content
    const response = await fetch(blob.url);
    const data = await response.text();

    return NextResponse.json({ data, url: blob.url, uploadedAt: blob.uploadedAt });
  } catch (error) {
    console.error('[API Blob Get] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get blob' },
      { status: 500 }
    );
  }
}
