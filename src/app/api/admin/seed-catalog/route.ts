import { NextRequest, NextResponse } from 'next/server';
import { storeItem } from '@/lib/postgresStorage';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    // This route is deprecated - items should be added via the Add Item or Bulk Import routes
    return NextResponse.json({
      error: 'This route is deprecated. Please use Admin → Add Item or Admin → Bulk Import to add items.',
      suggestion: 'All items should be added through the admin panel, not seeded from code.'
    }, { status: 410 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
