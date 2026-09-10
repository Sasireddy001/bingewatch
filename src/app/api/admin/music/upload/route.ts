import { NextRequest, NextResponse } from 'next/server';
import { uploadAudioFile, validateAudioFile } from '@/lib/vercelBlobStorage';
import { AudioAsset, AudioAssetStatus } from '@/types/media';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  // Vercel Blob Storage automatically uses the environment variable
  // No manual check needed - if the package is installed and configured, it will work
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

    // Upload to Vercel Blob Storage
    const { storageKey, publicUrl, downloadUrl, error: uploadError } = await uploadAudioFile(file, trackId);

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
      publicUrl: publicUrl, // Use the proxy URL from upload function
      downloadUrl: downloadUrl, // Store the actual downloadUrl for reference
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
