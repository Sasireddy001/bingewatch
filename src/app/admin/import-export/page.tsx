'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Download, Upload, FileJson, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function ImportExport() {
  const { exportToJSON, importFromJSON, items, collections } = useMediaStoreV2();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');

  const handleExportJSON = () => {
    setIsExporting(true);
    try {
      const json = exportToJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sasihub-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Failed to export data');
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportJSON = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus('idle');
    setImportMessage('');

    try {
      const text = await file.text();
      await importFromJSON(text);
      setImportStatus('success');
      setImportMessage('Data imported successfully!');
    } catch (error) {
      setImportStatus('error');
      setImportMessage('Failed to import data. Please check the file format.');
      console.error('Import error:', error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleExportCSV = () => {
    setIsExporting(true);
    try {
      // CSV Header
      const headers = ['ID', 'Title', 'Type', 'Category', 'Genres', 'Release Year', 'Status', 'Personal Rating', 'Favorite'];
      
      // CSV Rows
      const rows = items.map(item => [
        item.id,
        `"${item.title.replace(/"/g, '""')}"`,
        item.type,
        item.category,
        `"${item.genres.join(', ')}"`,
        item.releaseYear,
        item.status,
        item.personalRating || 0,
        item.isFavorite ? 'Yes' : 'No',
      ]);

      const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sasihub-catalog-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Failed to export CSV');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: 'clamp(24px, 4vw, 32px)',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '8px',
        }}>
          Import / Export
        </h1>
        <p style={{ color: '#9ca3af', margin: 0 }}>
          Backup and restore your catalog data
        </p>
      </div>

      {/* Statistics */}
      <div style={{
        backgroundColor: '#1a1a2e',
        border: '1px solid #1e293b',
        borderRadius: '12px',
        padding: '20px',
        marginBottom: '32px',
      }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '16px',
        }}>
          Current Catalog
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '16px',
        }}>
          <div>
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>Total Items</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{items.length}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>Collections</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{collections.length}</div>
          </div>
          <div>
            <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px' }}>Favorites</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ec4899' }}>
              {items.filter(item => item.isFavorite).length}
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '16px',
        }}>
          Export Data
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '16px',
        }}>
          <button
            onClick={handleExportJSON}
            disabled={isExporting}
            style={{
              backgroundColor: '#10b981',
              color: '#ffffff',
              border: 'none',
              padding: '20px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isExporting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            {isExporting ? (
              <Loader2 style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite' }} />
            ) : (
              <FileJson style={{ width: '24px', height: '24px' }} />
            )}
            <div style={{ textAlign: 'left' }}>
              <div>Export as JSON</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 'normal' }}>
                Complete backup with all data
              </div>
            </div>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            style={{
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              padding: '20px',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: isExporting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            {isExporting ? (
              <Loader2 style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite' }} />
            ) : (
              <FileText style={{ width: '24px', height: '24px' }} />
            )}
            <div style={{ textAlign: 'left' }}>
              <div>Export as CSV</div>
              <div style={{ fontSize: '12px', color: '#9ca3af', fontWeight: 'normal' }}>
                Spreadsheet-compatible format
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Import Section */}
      <div>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#ffffff',
          marginBottom: '16px',
        }}>
          Import Data
        </h2>
        <div style={{
          backgroundColor: '#1a1a2e',
          border: '1px solid #1e293b',
          borderRadius: '12px',
          padding: '24px',
        }}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              padding: '40px',
              border: '2px dashed #1e293b',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#10b981';
              e.currentTarget.style.backgroundColor = '#1e293b';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#1e293b';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <input
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              disabled={isImporting}
              style={{ display: 'none' }}
              id="import-file"
            />
            <label htmlFor="import-file" style={{ cursor: 'pointer' }}>
              {isImporting ? (
                <Loader2 style={{ width: '48px', height: '48px', color: '#10b981', animation: 'spin 1s linear infinite' }} />
              ) : (
                <Upload style={{ width: '48px', height: '48px', color: '#10b981' }} />
              )}
            </label>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#ffffff', marginBottom: '4px' }}>
                {isImporting ? 'Importing...' : 'Click to upload JSON file'}
              </div>
              <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                Select a backup file to restore
              </div>
            </div>
          </label>
          </div>

          {importStatus !== 'idle' && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px',
              borderRadius: '8px',
              backgroundColor: importStatus === 'success' ? '#10b98120' : '#ef444420',
              border: `1px solid ${importStatus === 'success' ? '#10b981' : '#ef4444'}`,
              color: importStatus === 'success' ? '#10b981' : '#ef4444',
            }}>
              {importStatus === 'success' ? (
                <CheckCircle style={{ width: '20px', height: '20px' }} />
              ) : (
                <AlertCircle style={{ width: '20px', height: '20px' }} />
              )}
              {importMessage}
            </div>
          )}

          <div style={{ marginTop: '16px', fontSize: '14px', color: '#9ca3af' }}>
            <strong>Warning:</strong> Importing will add new items and update existing ones. 
            Make sure to backup your current data before importing.
          </div>
        </div>
      </div>
    </div>
  );
}
