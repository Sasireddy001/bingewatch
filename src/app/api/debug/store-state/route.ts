import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const trackId = searchParams.get('trackId');

  // This endpoint can't access client-side store state directly
  // But we can return information about what the client should check
  return NextResponse.json({
    message: 'Client-side store state check',
    instructions: 'Check browser console for STEP 1-8 logs',
    trackId,
    note: 'Client logs are not being sent to server - check browser console directly',
  });
}
