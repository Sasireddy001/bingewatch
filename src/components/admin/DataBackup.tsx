'use client';

import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { Database } from 'lucide-react';
import { useState } from 'react';

export function DataBackup() {
  const { exportToJSON, importFromJSON } = useMediaStoreV2();
  const [isImporting, setIsImporting] = useState(false);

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

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const jsonData = e.target?.result as string;
        await importFromJSON(jsonData);
        alert('JSON backup restored successfully!');
        window.location.reload();
      } catch (error) {
        alert('Failed to restore backup. Please check the file format.');
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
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

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'stretch' }}>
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
        disabled={isImporting}
        style={{
          ...buttonStyle,
          opacity: isImporting ? 0.5 : 1,
          cursor: isImporting ? 'not-allowed' : 'pointer'
        }}
        onMouseEnter={(e) => {
          if (!isImporting) e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Database style={{ width: '16px', height: '16px' }} />
        {isImporting ? 'Importing...' : 'Import JSON'}
      </button>
      <input
        id="json-input"
        type="file"
        accept=".json"
        onChange={handleJSONImport}
        style={{ display: 'none' }}
      />
    </div>
  );
}
