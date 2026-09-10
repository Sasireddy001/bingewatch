import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

let supabase: any = null;

// Initialize Supabase client (works on both client and server)
if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Audio upload will not work.');
}

const BUCKET_NAME = 'audio-files';

export async function uploadAudioFile(
  file: File,
  trackId: string
): Promise<{ storageKey: string; publicUrl: string; error?: string }> {
  if (!supabase) {
    return { storageKey: '', publicUrl: '', error: 'Supabase not configured' };
  }

  try {
    // Generate unique storage key
    const fileExt = file.name.split('.').pop();
    const fileName = `${trackId}-${Date.now()}.${fileExt}`;
    const storageKey = `audio/${fileName}`;

    console.log('[SupabaseStorage] Attempting upload:', {
      bucket: BUCKET_NAME,
      storageKey,
      fileSize: file.size,
      fileType: file.type
    });

    // Upload file directly with proper audio settings
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storageKey, file, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type, // Explicitly set content type
        duplex: 'half', // Better for streaming
      });

    if (uploadError) {
      console.error('[SupabaseStorage] Upload error:', uploadError);
      console.error('[SupabaseStorage] Upload error details:', JSON.stringify(uploadError, null, 2));

      // Check if it's an RLS error and provide specific guidance
      if (uploadError.message.includes('row-level security') || uploadError.message.includes('violates')) {
        return {
          storageKey: '',
          publicUrl: '',
          error: 'RLS Policy Error: Go to Supabase Dashboard → Storage → Policies → Click "New Policy" → Select "Get started quickly" → Choose "Allow uploads" → Select bucket "audio-files" → Click "Use this template" → Save'
        };
      }

      return { storageKey: '', publicUrl: '', error: `Upload failed: ${uploadError.message}` };
    }

    console.log('[SupabaseStorage] Upload successful:', uploadData);

    // Get signed URL (works with RLS enabled, more secure)
    const { data: { signedUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(storageKey, 60 * 60 * 24 * 365 * 10); // 10 years expiration

    if (!signedUrl) {
      return { storageKey: '', publicUrl: '', error: 'Failed to generate signed URL' };
    }

    console.log('[SupabaseStorage] Signed URL generated successfully');
    return { storageKey, publicUrl: signedUrl };
  } catch (error) {
    console.error('[SupabaseStorage] Upload error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Upload failed';
    return { storageKey: '', publicUrl: '', error: errorMessage };
  }
}

export async function deleteAudioFile(storageKey: string): Promise<{ error?: string }> {
  if (!supabase) {
    return { error: 'Supabase not configured' };
  }

  try {
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([storageKey]);

    if (error) {
      console.error('Delete error:', error);
      return { error: error.message };
    }

    return {};
  } catch (error) {
    console.error('Delete error:', error);
    return { error: 'Delete failed' };
  }
}

export async function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.src = URL.createObjectURL(file);

    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(audio.src);
      resolve(audio.duration);
    });

    audio.addEventListener('error', () => {
      URL.revokeObjectURL(audio.src);
      reject(new Error('Failed to load audio'));
    });
  });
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
