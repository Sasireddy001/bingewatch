import { put, del } from '@vercel/blob';

console.log('[VercelBlobStorage] Environment check:', {
  hasBlobReadWriteToken: !!process.env.BLOB_READ_WRITE_TOKEN,
  allEnv: Object.keys(process.env).filter(k => k.includes('BLOB'))
});

export async function uploadAudioFile(
  file: File,
  trackId: string
): Promise<{ storageKey: string; publicUrl: string; downloadUrl?: string; error?: string }> {
  try {
    // Generate deterministic storage key (use track ID instead of timestamp)
    const fileExt = file.name.split('.').pop();
    const fileName = `${trackId}.${fileExt}`;
    const storageKey = `audio/${fileName}`;

    console.log('[VercelBlobStorage] Attempting upload:', {
      storageKey,
      fileSize: file.size,
      fileType: file.type,
      fileName,
    });

    // Upload to Vercel Blob Storage with private access
    // Using upsert to overwrite if file already exists
    const blob = await put(storageKey, file, {
      access: 'private',
      contentType: file.type,
    });

    console.log('[VercelBlobStorage] Upload successful:', blob);

    // Return the proxy URL for playback (deterministic URL based on track ID)
    const proxyPath = fileName;
    return { storageKey, publicUrl: `/api/audio/${proxyPath}`, downloadUrl: blob.downloadUrl };
  } catch (error) {
    console.error('[VercelBlobStorage] Upload error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Upload failed';
    return { storageKey: '', publicUrl: '', error: errorMessage };
  }
}

export async function deleteAudioFile(storageKey: string): Promise<{ error?: string }> {
  try {
    await del(storageKey);
    return {};
  } catch (error) {
    console.error('[VercelBlobStorage] Delete error:', error);
    return { error: 'Delete failed' };
  }
}

export function validateAudioFile(file: File): { valid: boolean; error?: string } {
  const allowedMimeTypes = [
    'audio/mpeg',
    'audio/mp3',
    'audio/m4a',
    'audio/x-m4a',
    'audio/wav',
    'audio/ogg',
  ];

  const maxSize = 50 * 1024 * 1024; // 50MB

  if (!allowedMimeTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Only MP3, M4A, WAV, and OGG are supported.' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'File too large. Maximum size is 50MB.' };
  }

  return { valid: true };
}
