import { put, del } from '@vercel/blob';

const storeId = process.env.BLOB_STORE_ID || 'store_HVXWO6PyufZ3QiZP';

console.log('[VercelBlobStorage] Environment check:', {
  storeId,
  hasBlobReadWriteToken: !!process.env.BLOB_READ_WRITE_TOKEN,
  allEnv: Object.keys(process.env).filter(k => k.includes('BLOB'))
});

export async function uploadAudioFile(
  file: File,
  trackId: string
): Promise<{ storageKey: string; publicUrl: string; error?: string }> {
  try {
    // Generate unique storage key
    const fileExt = file.name.split('.').pop();
    const fileName = `${trackId}-${Date.now()}.${fileExt}`;
    const storageKey = `audio/${fileName}`;

    console.log('[VercelBlobStorage] Attempting upload:', {
      storageKey,
      fileSize: file.size,
      fileType: file.type,
      storeId
    });

    // Upload to Vercel Blob Storage with explicit store ID
    const blob = await put(storageKey, file, {
      access: 'public',
      contentType: file.type,
    }, {
      storeId
    });

    console.log('[VercelBlobStorage] Upload successful:', blob);

    return { storageKey, publicUrl: blob.url };
  } catch (error) {
    console.error('[VercelBlobStorage] Upload error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Upload failed';
    return { storageKey: '', publicUrl: '', error: errorMessage };
  }
}

export async function deleteAudioFile(storageKey: string): Promise<{ error?: string }> {
  try {
    await del(storageKey, { storeId });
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
