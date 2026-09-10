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

    // Convert File to ArrayBuffer to avoid disk writes
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = new Uint8Array(arrayBuffer);

    // Upload file directly with proper audio settings
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storageKey, fileBuffer, {
        cacheControl: '3600',
        upsert: true,
        contentType: file.type, // Explicitly set content type
        duplex: 'half', // Better for streaming
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);

      // Check if it's an RLS policy error
      if (uploadError.message.includes('row-level security') || uploadError.message.includes('policy')) {
        return {
          storageKey: '',
          publicUrl: '',
          error: 'RLS Policy Error: Please ensure Supabase Storage has proper policies. Go to Supabase Dashboard → Storage → Policies → storage.objects → Add Policy with: Operation: INSERT, Check expression: bucket_id = "audio-files", Target roles: anon'
        };
      }

      // Check if bucket doesn't exist
      if (uploadError.message.includes('bucket') || uploadError.message.includes('not found')) {
        return {
          storageKey: '',
          publicUrl: '',
          error: 'Bucket not found: Please create the "audio-files" bucket in Supabase Storage first.'
        };
      }

      return { storageKey: '', publicUrl: '', error: `Upload failed: ${uploadError.message}` };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storageKey);

    return { storageKey, publicUrl };
  } catch (error) {
    console.error('Upload error:', error);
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
