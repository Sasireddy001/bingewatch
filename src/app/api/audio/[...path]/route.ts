import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    const pathString = path.join('/');
    
    console.log('[AudioProxy] Full request URL:', request.url);
    console.log('[AudioProxy] Path array:', path);
    console.log('[AudioProxy] Path string:', pathString);
    
    // Prepend "audio/" to the path for Vercel Blob storage
    const blobPath = `audio/${pathString}`;
    
    console.log('[AudioProxy] Blob path:', blobPath);
    console.log('[AudioProxy] BLOB_STORE_ID:', process.env.BLOB_STORE_ID);
    console.log('[AudioProxy] Has BLOB_READ_WRITE_TOKEN:', !!process.env.BLOB_READ_WRITE_TOKEN);

    if (!process.env.BLOB_STORE_ID) {
      console.error('[AudioProxy] BLOB_STORE_ID is missing');
      return NextResponse.json({ error: 'BLOB_STORE_ID is missing' }, { status: 500 });
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      console.error('[AudioProxy] BLOB_READ_WRITE_TOKEN is missing');
      return NextResponse.json({ error: 'BLOB_READ_WRITE_TOKEN is missing' }, { status: 500 });
    }

    // Use list to find the blob and get its downloadUrl
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: 'audio' });
    const blob = blobs.find(b => b.pathname === blobPath);
    
    if (!blob) {
      console.error('[AudioProxy] Blob not found:', blobPath);
      return NextResponse.json({ error: 'Blob not found' }, { status: 404 });
    }
    
    console.log('[AudioProxy] Blob found:', {
      pathname: blob.pathname,
      size: blob.size,
      uploadedAt: blob.uploadedAt,
      downloadUrl: blob.downloadUrl,
    });

    // Redirect to the signed downloadUrl
    console.log('[AudioProxy] Redirecting to downloadUrl');
    return NextResponse.redirect(blob.downloadUrl);
  } catch (error: any) {
    console.error('[AudioProxy] Error:', error);
    return NextResponse.json({ 
      error: error.message, 
      stack: error.stack,
      details: error.toString(),
    }, { status: 500 });
  }
}
