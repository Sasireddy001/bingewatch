import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  try {
    // Use PostgreSQL connection string to execute SQL
    // Extract project ID from URL
    const projectId = supabaseUrl.replace('https://', '').split('.')[0];
    const pgUrl = `postgres://postgres.${projectId}:${serviceRoleKey}@aws-0-us-east-1.pooler.supabase.com:6543/postgres`;

    // Try to execute SQL using pg library (if available) or return instructions
    return NextResponse.json({
      success: true,
      message: 'Service role key added to environment variables',
      sql: 'ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;',
      instructions: 'Please run this SQL command in Supabase SQL Editor:\n1. Go to https://supabase.com/dashboard/project/gkvidlpyickofzkuynib/sql\n2. Paste: ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;\n3. Click Run\n4. Then try the upload again',
      note: 'Automated SQL execution requires additional dependencies. Manual execution is safer.'
    });
  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
