import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  // This endpoint helps debug language normalization issues
  return NextResponse.json({
    message: 'Language normalization debugging endpoint',
    instructions: 'Check browser localStorage for media-storage to see actual language values',
    fix: 'Existing data in localStorage may still have old language codes. Clear localStorage or re-import data to apply normalization.'
  });
}