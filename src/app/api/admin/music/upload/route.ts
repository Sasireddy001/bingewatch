import { NextRequest, NextResponse } from 'next/server';
import { uploadAudioFile, validateAudioFile } from '@/lib/supabaseStorage';
import { AudioAsset, AudioAssetStatus } from '@/types/media';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Check if Supabase is configured
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: 'Supabase not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const trackId = formData.get('trackId') as string;
    const duration = formData.get('duration') as string; // Get duration from client

    if (!file || !trackId) {
      return NextResponse.json(
        { error: 'Missing file or trackId' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateAudioFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Check file size (10MB limit for Vercel)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 10MB for Vercel deployment.' },
        { status: 400 }
      );
    }

    // Upload to Supabase (streams directly without saving to disk)
    const { storageKey, publicUrl, error: uploadError } = await uploadAudioFile(file, trackId);

    if (uploadError) {
      return NextResponse.json(
        { error: uploadError },
        { status: 500 }
      );
    }

    // Create audio asset record (this would normally be saved to database)
    const audioAsset: AudioAsset = {
      id: `audio-${Date.now()}`,
      trackId,
      storageProvider: 'supabase',
      storageKey,
      publicUrl,
      mimeType: file.type,
      fileSize: file.size,
      duration: duration ? parseFloat(duration) : 0, // Use client-provided duration
      originalFileName: file.name,
      uploadedAt: new Date(),
      updatedAt: new Date(),
      status: 'ready',
    };

    return NextResponse.json({
      success: true,
      audioAsset,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
