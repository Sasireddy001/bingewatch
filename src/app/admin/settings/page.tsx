'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanupResult, setCleanupResult] = useState<any>(null);
  const [isClearingImages, setIsClearingImages] = useState(false);
  const [clearImagesResult, setClearImagesResult] = useState<any>(null);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [clearAllResult, setClearAllResult] = useState<any>(null);
  const [isDeletingAllBlob, setIsDeletingAllBlob] = useState(false);
  const [deleteAllBlobResult, setDeleteAllBlobResult] = useState<any>(null);

  const handleCleanupOrphaned = async () => {
    if (!confirm('This will remove blob data for items that no longer exist in your catalog. Continue?')) {
      return;
    }

    setIsCleaning(true);
    setCleanupResult(null);

    try {
      const response = await fetch('/api/admin/cleanup-orphaned', {
        method: 'POST',
      });

      const data = await response.json();
      setCleanupResult(data);
    } catch (error) {
      setCleanupResult({ error: 'Failed to cleanup orphaned data' });
    } finally {
      setIsCleaning(false);
    }
  };

  const handleClearImages = async () => {
    if (!confirm('This will delete all poster and backdrop URLs from items except the 2 hero items. This action cannot be undone. Continue?')) {
      return;
    }

    setIsClearingImages(true);
    setClearImagesResult(null);

    try {
      const response = await fetch('/api/admin/clear-images', {
        method: 'POST',
      });

      const data = await response.json();
      setClearImagesResult(data);
    } catch (error) {
      setClearImagesResult({ error: 'Failed to clear images' });
    } finally {
      setIsClearingImages(false);
    }
  };

  const handleClearAllExcept = async () => {
    if (!confirm('This will delete ALL items from blob storage EXCEPT Fight Club and Attack on Titan. This action cannot be undone. Continue?')) {
      return;
    }

    setIsClearingAll(true);
    setClearAllResult(null);

    try {
      const response = await fetch('/api/admin/clear-all-except', {
        method: 'POST',
      });

      const data = await response.json();
      setClearAllResult(data);
    } catch (error) {
      setClearAllResult({ error: 'Failed to clear items' });
    } finally {
      setIsClearingAll(false);
    }
  };

  const handleDeleteAllBlob = async () => {
    if (!confirm('This will delete ALL blob data including all poster URLs, banner URLs, and exported data. This will completely clear blob storage. This action cannot be undone. Continue?')) {
      return;
    }

    setIsDeletingAllBlob(true);
    setDeleteAllBlobResult(null);

    try {
      const response = await fetch('/api/admin/delete-all-blob', {
        method: 'POST',
      });

      const data = await response.json();
      setDeleteAllBlobResult(data);
    } catch (error) {
      setDeleteAllBlobResult({ error: 'Failed to delete blob data' });
    } finally {
      setIsDeletingAllBlob(false);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
        Settings
      </h1>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Data Management
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Remove blob data for items that no longer exist in your catalog (e.g., Fight Club, Attack on Titan).
          </p>
          <button
            onClick={handleCleanupOrphaned}
            disabled={isCleaning}
            style={{
              padding: '12px 24px',
              backgroundColor: isCleaning ? '#1e293b' : '#ef4444',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isCleaning ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isCleaning) {
                e.currentTarget.style.backgroundColor = '#dc2626';
              }
            }}
            onMouseLeave={(e) => {
              if (!isCleaning) {
                e.currentTarget.style.backgroundColor = '#ef4444';
              }
            }}
          >
            {isCleaning ? 'Cleaning...' : 'Cleanup Orphaned Data'}
          </button>
        </div>

        {cleanupResult && (
          <div style={{
            padding: '16px',
            backgroundColor: cleanupResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: cleanupResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: cleanupResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {cleanupResult.error ? (
              <div>Error: {cleanupResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {cleanupResult.message}
                </div>
                {cleanupResult.deletedBlobs && cleanupResult.deletedBlobs.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Deleted: {cleanupResult.deletedBlobs.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Image Management
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Delete all poster and backdrop URLs from items except the 2 hero items. This will clear images from all non-hero items.
          </p>
          <button
            onClick={handleClearImages}
            disabled={isClearingImages}
            style={{
              padding: '12px 24px',
              backgroundColor: isClearingImages ? '#1e293b' : '#f59e0b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isClearingImages ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isClearingImages) {
                e.currentTarget.style.backgroundColor = '#d97706';
              }
            }}
            onMouseLeave={(e) => {
              if (!isClearingImages) {
                e.currentTarget.style.backgroundColor = '#f59e0b';
              }
            }}
          >
            {isClearingImages ? 'Clearing...' : 'Clear All Images (Except Hero)'}
          </button>
        </div>

        {clearImagesResult && (
          <div style={{
            padding: '16px',
            backgroundColor: clearImagesResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: clearImagesResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: clearImagesResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {clearImagesResult.error ? (
              <div>Error: {clearImagesResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {clearImagesResult.message}
                </div>
                {clearImagesResult.clearedItems && clearImagesResult.clearedItems.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Cleared images from: {clearImagesResult.clearedItems.join(', ')}
                  </div>
                )}
                {clearImagesResult.excludedItems && clearImagesResult.excludedItems.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>
                    Excluded hero items: {clearImagesResult.excludedItems.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          Complete Data Clear
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            Delete ALL items from blob storage EXCEPT Fight Club and Attack on Titan. This will remove all movies, series, anime, games, and music data except those two items.
          </p>
          <button
            onClick={handleClearAllExcept}
            disabled={isClearingAll}
            style={{
              padding: '12px 24px',
              backgroundColor: isClearingAll ? '#1e293b' : '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isClearingAll ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isClearingAll) {
                e.currentTarget.style.backgroundColor = '#b91c1c';
              }
            }}
            onMouseLeave={(e) => {
              if (!isClearingAll) {
                e.currentTarget.style.backgroundColor = '#dc2626';
              }
            }}
          >
            {isClearingAll ? 'Clearing...' : 'Clear All Except Fight Club & Attack on Titan'}
          </button>
        </div>

        {clearAllResult && (
          <div style={{
            padding: '16px',
            backgroundColor: clearAllResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: clearAllResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: clearAllResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {clearAllResult.error ? (
              <div>Error: {clearAllResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {clearAllResult.message}
                </div>
                {clearAllResult.deletedItems && clearAllResult.deletedItems.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Deleted: {clearAllResult.deletedItems.join(', ')}
                  </div>
                )}
                {clearAllResult.keptItems && clearAllResult.keptItems.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>
                    Kept: {clearAllResult.keptItems.join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ 
        backgroundColor: '#1a1a1a', 
        border: '1px solid #333333', 
        borderRadius: '12px', 
        padding: '20px', 
        marginBottom: '24px' 
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: '600', color: '#ffffff', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
          ⚠️ Nuclear Option - Delete All Blob Data
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <p style={{ color: '#9ca3af', marginBottom: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
            <strong style={{ color: '#ef4444' }}>WARNING:</strong> This will delete ALL blob data including all poster URLs, banner URLs, and exported data. This will completely clear blob storage and the site will fall back to hardcoded data. This action cannot be undone.
          </p>
          <button
            onClick={handleDeleteAllBlob}
            disabled={isDeletingAllBlob}
            style={{
              padding: '12px 24px',
              backgroundColor: isDeletingAllBlob ? '#1e293b' : '#991b1b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              cursor: isDeletingAllBlob ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!isDeletingAllBlob) {
                e.currentTarget.style.backgroundColor = '#7f1d1d';
              }
            }}
            onMouseLeave={(e) => {
              if (!isDeletingAllBlob) {
                e.currentTarget.style.backgroundColor = '#991b1b';
              }
            }}
          >
            {isDeletingAllBlob ? 'Deleting...' : '🗑️ Delete All Blob Data'}
          </button>
        </div>

        {deleteAllBlobResult && (
          <div style={{
            padding: '16px',
            backgroundColor: deleteAllBlobResult.error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            border: deleteAllBlobResult.error ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            color: deleteAllBlobResult.error ? '#ef4444' : '#10b981',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          }}>
            {deleteAllBlobResult.error ? (
              <div>Error: {deleteAllBlobResult.error}</div>
            ) : (
              <div>
                <div style={{ fontWeight: '600', marginBottom: '8px' }}>
                  {deleteAllBlobResult.message}
                </div>
                {deleteAllBlobResult.deletedBlobs && deleteAllBlobResult.deletedBlobs.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '8px' }}>
                    Deleted {deleteAllBlobResult.deletedBlobs.length} blob files
                  </div>
                )}
                {deleteAllBlobResult.errors && deleteAllBlobResult.errors.length > 0 && (
                  <div style={{ fontSize: '12px', marginTop: '4px', color: '#fbbf24' }}>
                    Errors: {deleteAllBlobResult.errors.length} files failed to delete
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
