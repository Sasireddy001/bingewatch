import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const logs = await request.json();
    console.log('=== CLIENT LOGS ===');
    console.log(JSON.stringify(logs, null, 2));
    console.log('=== END CLIENT LOGS ===');
    
    return NextResponse.json({ success: true, message: 'Logs received' });
  } catch (error) {
    console.error('Failed to receive logs:', error);
    return NextResponse.json({ error: 'Failed to receive logs' }, { status: 500 });
  }
}
