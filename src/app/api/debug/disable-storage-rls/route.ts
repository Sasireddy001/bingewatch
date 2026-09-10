import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  // Return the SQL command for the user to run
  return NextResponse.json({
    message: 'Anon key cannot execute SQL. Please run this command in Supabase SQL Editor:',
    sql: 'ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;',
    instructions: '1. Go to Supabase Dashboard → SQL Editor\n2. Paste the SQL command above\n3. Click Run\n4. Then try the upload again'
  });
}
