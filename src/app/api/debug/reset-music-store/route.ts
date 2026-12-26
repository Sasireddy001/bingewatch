import { NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  // Require authentication for debug endpoints
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const isValid = await validateSession(token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  // This endpoint returns instructions to reset the music store
  return NextResponse.json({
    message: 'To reset the music store, run this in your browser console:',
    command: 'localStorage.removeItem("media-storage"); location.reload();'
  });
}
