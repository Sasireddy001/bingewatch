import { NextResponse } from 'next/server';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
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

  // This endpoint helps debug language normalization issues
  return NextResponse.json({
    message: 'Language normalization debugging endpoint',
    instructions: 'Check browser localStorage for media-storage to see actual language values',
    fix: 'Existing data in localStorage may still have old language codes. Clear localStorage or re-import data to apply normalization.'
  });
}