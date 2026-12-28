import { NextRequest, NextResponse } from 'next/server';
import { del } from '@vercel/blob';

export async function DELETE(request: NextRequest) {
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

    await del(key, { token });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API Blob Delete] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete blob' },
      { status: 500 }
    );
  }
}
