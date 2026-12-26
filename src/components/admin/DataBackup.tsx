'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Download, Upload, FileSpreadsheet, Database, Cloud, ArrowDown, ArrowUp } from 'lucide-react';
import { useState } from 'react';

export function DataBackup() {
  const { exportToCSV, importFromCSV, exportToJSON, importFromJSON, syncFromCloud, syncToCloud } = useMediaStore();
  const [isImporting, setIsImporting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleCSVExport = () => {
    const csv = exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `archive-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csvData = e.target?.result as string;
        importFromCSV(csvData);
        alert('CSV imported successfully!');
        window.location.reload();
      } catch (error) {
        alert('Failed to import CSV. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleJSONExport = () => {
    const json = exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `archive-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleJSONImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonData = e.target?.result as string;
        importFromJSON(jsonData);
        alert('JSON backup restored successfully!');
        window.location.reload();
      } catch (error) {
        alert('Failed to restore backup. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleSyncFromCloud = async () => {
    setIsSyncing(true);
    try {
      await syncFromCloud();
      alert('Data synced from cloud successfully!');
      window.location.reload();
    } catch (error) {
      alert('Failed to sync from cloud. Please check your Vercel Blob configuration.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncToCloud = async () => {
    setIsSyncing(true);
    try {
      await syncToCloud();
      alert('Data synced to cloud successfully!');
    } catch (error) {
      alert('Failed to sync to cloud. Please check your Vercel Blob configuration.');
    } finally {
      setIsSyncing(false);
    }
  };

  const buttonStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    backgroundColor: '#171717',
    color: '#fafafa',
    padding: '12px 24px',
    borderRadius: '9999px',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: 'Inter, sans-serif',
    border: '1px solid #262626',
    cursor: 'pointer',
    transition: 'all 0.2s',
    height: '44px',
    flexShrink: 0,
    whiteSpace: 'nowrap'
  };

  const buttonHoverStyle = {
    backgroundColor: '#262626'
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'stretch' }}>
      <button
        onClick={handleCSVExport}
        style={buttonStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <FileSpreadsheet style={{ width: '16px', height: '16px' }} />
        Export CSV
      </button>
      <button
        onClick={() => document.getElementById('csv-input')?.click()}
        style={buttonStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <FileSpreadsheet style={{ width: '16px', height: '16px' }} />
        Import CSV
      </button>
      <input
        id="csv-input"
        type="file"
        accept=".csv"
        onChange={handleCSVImport}
        style={{ display: 'none' }}
      />
      <button
        onClick={handleJSONExport}
        style={buttonStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Database style={{ width: '16px', height: '16px' }} />
        Export JSON
      </button>
      <button
        onClick={() => document.getElementById('json-input')?.click()}
        style={buttonStyle}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Database style={{ width: '16px', height: '16px' }} />
        Import JSON
      </button>
      <input
        id="json-input"
        type="file"
        accept=".json"
        onChange={handleJSONImport}
        style={{ display: 'none' }}
      />
      <div style={{ width: '1px', height: '44px', backgroundColor: '#262626', margin: '0 8px' }} />
      <button
        onClick={handleSyncFromCloud}
        disabled={isSyncing}
        style={{
          ...buttonStyle,
          opacity: isSyncing ? 0.5 : 1,
          cursor: isSyncing ? 'not-allowed' : 'pointer'
        }}
        onMouseEnter={(e) => {
          if (!isSyncing) e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Cloud style={{ width: '16px', height: '16px' }} />
        <ArrowDown style={{ width: '14px', height: '14px', marginLeft: '4px' }} />
        {isSyncing ? 'Syncing...' : 'Sync from Cloud'}
      </button>
      <button
        onClick={handleSyncToCloud}
        disabled={isSyncing}
        style={{
          ...buttonStyle,
          opacity: isSyncing ? 0.5 : 1,
          cursor: isSyncing ? 'not-allowed' : 'pointer'
        }}
        onMouseEnter={(e) => {
          if (!isSyncing) e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Cloud style={{ width: '16px', height: '16px' }} />
        <ArrowUp style={{ width: '14px', height: '14px', marginLeft: '4px' }} />
        {isSyncing ? 'Syncing...' : 'Sync to Cloud'}
      </button>
    </div>
  );
}
