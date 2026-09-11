import { NextRequest, NextResponse } from 'next/server';
import { uploadAudioFile, validateAudioFile } from '@/lib/vercelBlobStorage';
import { AudioAsset, AudioAssetStatus } from '@/types/media';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  console.log('=== UPLOAD API START ===');
  
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const trackId = formData.get('trackId') as string;
    const duration = formData.get('duration') as string;

    console.log('[Upload API] Request received:', {
      trackId,
      fileName: file?.name,
      fileSize: file?.size,
      fileType: file?.type,
      duration,
    });

    if (!file || !trackId) {
      console.error('[Upload API] Missing file or trackId');
      return NextResponse.json(
        { error: 'Missing file or trackId' },
        { status: 400 }
      );
    }

    // Validate file
    const validation = validateAudioFile(file);
    if (!validation.valid) {
      console.error('[Upload API] Validation failed:', validation.error);
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    console.log('[Upload API] File validated, uploading to Vercel Blob...');

    // Upload to Vercel Blob Storage
    const { storageKey, publicUrl, downloadUrl, error: uploadError } = await uploadAudioFile(file, trackId);

    if (uploadError) {
      console.error('[Upload API] Upload failed:', uploadError);
      return NextResponse.json(
        { error: uploadError },
        { status: 500 }
      );
    }

    console.log('[Upload API] Upload successful:', {
      storageKey,
      publicUrl,
      downloadUrl,
    });

    // Create audio asset record
    const audioAsset: AudioAsset = {
      id: `audio-${Date.now()}`,
      trackId,
      storageProvider: 'vercel-blob',
      storageKey,
      publicUrl: publicUrl,
      downloadUrl: downloadUrl,
      mimeType: file.type,
      fileSize: file.size,
      duration: duration ? parseFloat(duration) : 0,
      originalFileName: file.name,
      uploadedAt: new Date(),
      updatedAt: new Date(),
      status: 'ready',
    };

    console.log('[Upload API] Audio asset created:', {
      id: audioAsset.id,
      trackId: audioAsset.trackId,
      publicUrl: audioAsset.publicUrl,
    });

    const response = {
      success: true,
      audioAsset,
    };

    console.log('[Upload API] Returning response:', response);
    return NextResponse.json(response);
  } catch (error) {
    console.error('[Upload API] Error:', error);
    return NextResponse.json(
      { error: 'Upload failed' },
      { status: 500 }
    );
  }
}
