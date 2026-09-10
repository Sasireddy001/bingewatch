import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  // This endpoint returns instructions to reset the music store
  return NextResponse.json({
    message: 'To reset the music store, run this in your browser console:',
    command: 'localStorage.removeItem("media-storage"); location.reload();'
  });
}
