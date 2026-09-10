import { NextRequest, NextResponse } from 'next/server';
import { uploadAudioFile, validateAudioFile } from '@/lib/vercelBlobStorage';
import { AudioAsset, AudioAssetStatus } from '@/types/media';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Check if Vercel Blob Storage is available
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: 'Vercel Blob Storage not configured. Please set BLOB_READ_WRITE_TOKEN environment variable.' },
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

    // Upload to Supabase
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
      storageProvider: 'vercel-blob',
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
