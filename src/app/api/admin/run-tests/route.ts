import { NextResponse } from 'next/server';
import { runBlobStorageTests } from '@/lib/blobStorageTests';

export const dynamic = 'force-dynamic';

export async function GET() {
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
