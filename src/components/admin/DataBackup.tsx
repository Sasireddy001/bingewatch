'use client';

import { useMediaStore } from '@/store/mediaStore';
import { Download, Upload, FileSpreadsheet, Database } from 'lucide-react';
import { useState } from 'react';

export function DataBackup() {
  const { exportToCSV, importFromCSV, exportToJSON, importFromJSON } = useMediaStore();
  const [isImporting, setIsImporting] = useState(false);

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

  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={handleCSVExport}
        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export CSV
      </button>
      <label className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer text-sm">
        <FileSpreadsheet className="w-4 h-4" />
        Import CSV
        <input
          type="file"
          accept=".csv"
          onChange={handleCSVImport}
          className="hidden"
        />
      </label>
      <button
        onClick={handleJSONExport}
        className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
      >
        <Database className="w-4 h-4" />
        Export JSON
      </button>
      <label className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer text-sm">
        <Database className="w-4 h-4" />
        Import JSON
        <input
          type="file"
          accept=".json"
          onChange={handleJSONImport}
          className="hidden"
        />
      </label>
    </div>
  );
}
