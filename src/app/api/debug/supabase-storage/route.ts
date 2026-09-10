import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({
      error: 'Supabase not configured',
      configured: false
    });
  }

  const results: any = {
    configured: true,
    supabaseUrl,
    bucketCheck: null,
    bucketExists: false,
    files: null,
    error: null
  };

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check if bucket exists
    try {
      const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
      results.bucketCheck = buckets;
      results.bucketExists = buckets?.some((b: any) => b.name === 'audio-files') || false;
      results.bucketsError = bucketsError;
    } catch (bucketError: any) {
      results.bucketError = bucketError.message;
    }

    // List files in audio-files bucket if it exists
    if (results.bucketExists) {
      try {
        const { data: files, error: filesError } = await supabase.storage
          .from('audio-files')
          .list('audio', { limit: 10 });
        results.files = files;
        results.filesError = filesError;
      } catch (filesError: any) {
        results.filesError = filesError.message;
      }
    }

    return NextResponse.json(results);
  } catch (error: any) {
    results.error = error.message;
    return NextResponse.json(results, { status: 500 });
  }
}
