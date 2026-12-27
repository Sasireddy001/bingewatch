import { NextRequest, NextResponse } from 'next/server';
import { list } from '@vercel/blob';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const prefix = searchParams.get('prefix') || '';
    const token = searchParams.get('token') || process.env.NEXT_PUBLIC_BLOB_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN || '';

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 400 });
    }

    const { blobs } = await list({ prefix, token });

    return NextResponse.json({ blobs });
  } catch (error) {
    console.error('[API Blob List] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to list blobs' },
      { status: 500 }
    );
  }
}
