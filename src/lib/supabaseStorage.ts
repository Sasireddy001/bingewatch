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
    // Check if bucket exists, if not create it
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    
    if (listError) {
      console.error('Failed to list buckets:', listError);
      return { storageKey: '', publicUrl: '', error: 'Failed to access Supabase storage. Please check your Supabase configuration.' };
    }

    const bucketExists = buckets?.some((b: any) => b.name === BUCKET_NAME);

    if (!bucketExists) {
      const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
        public: true,
        allowedMimeTypes: ['audio/mpeg', 'audio/mp3', 'audio/m4a', 'audio/x-m4a', 'audio/wav', 'audio/ogg'],
        fileSizeLimit: 52428800, // 50MB
      });

      if (createError) {
        console.error('Failed to create bucket:', createError);
        // If bucket creation fails, try to proceed anyway (it might already exist)
        if (createError.message.includes('already exists')) {
          console.log('Bucket already exists, proceeding with upload');
        } else {
          return { storageKey: '', publicUrl: '', error: `Failed to create storage bucket: ${createError.message}. Please ensure your Supabase anon key has storage permissions.` };
        }
      }
    }

    // Generate unique storage key
    const fileExt = file.name.split('.').pop();
    const fileName = `${trackId}-${Date.now()}.${fileExt}`;
    const storageKey = `audio/${fileName}`;

    // Upload file
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storageKey, file, {
        cacheControl: '3600',
        upsert: true, // Allow overwriting if file exists
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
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
