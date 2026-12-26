import { NextResponse } from 'next/server';
import { runBlobStorageTests } from '@/lib/blobStorageTests';
import { validateSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Require authentication
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = authHeader.substring(7);
  const isValid = await validateSession(token);
  if (!isValid) {
    return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
  }

  try {
    const results = await runBlobStorageTests();
    const passed = results.filter(r => r.passed).length;
    const total = results.length;

    return NextResponse.json({
      success: true,
      summary: `${passed}/${total} tests passed`,
      results,
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Test execution failed',
    }, { status: 500 });
  }
}
