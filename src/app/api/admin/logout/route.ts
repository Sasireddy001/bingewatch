import { NextResponse } from 'next/server';
import { deleteSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    deleteSession(token);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('[AdminLogout] Error:', error);
    return NextResponse.json({ 
      error: 'Logout failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
