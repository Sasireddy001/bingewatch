import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateSession } from '@/lib/session';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: Request) {
  try {
    // Server-side authentication check using session validation
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('[DeleteItem] Missing or invalid authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const sessionValidation = await validateSession(token);
    
    if (!sessionValidation.valid) {
      console.error('[DeleteItem] Unauthorized access attempt - invalid or expired session');
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Item ID required' }, { status: 400 });
    }

    // Check if Supabase is configured
    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ 
        error: 'Supabase not configured',
        details: 'NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set'
      }, { status: 500 });
    }

    // Use service role key for server-side writes (bypasses RLS)
    // Fall back to anon key for local development
    const supabase = supabaseServiceKey 
      ? createClient(supabaseUrl, supabaseServiceKey)
      : createClient(supabaseUrl, supabaseAnonKey);

    // Delete item from Supabase
    const { error: deleteError } = await supabase
      .from('media_items')
      .delete()
      .eq('id', id);

    if (deleteError) {
      console.error('[DeleteItem] Error deleting item:', deleteError);
      return NextResponse.json({ 
        error: 'Failed to delete item',
        details: deleteError.message
      }, { status: 500 });
    }

    return NextResponse.json({ success: true, id });

  } catch (error) {
    console.error('[DeleteItem] Unexpected error:', error);
    return NextResponse.json({ 
      error: 'Unexpected error during item deletion',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
