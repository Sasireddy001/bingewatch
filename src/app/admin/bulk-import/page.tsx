'use client';

import { useState } from 'react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaType, MediaStatus } from '@/types/media';

export default function BulkImportPage() {
  const { addItem, items } = useMediaStoreV2();
  const [inputText, setInputText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [results, setResults] = useState<{ success: number; failed: number; skipped: number; errors: string[] }>({ success: 0, failed: 0, skipped: 0, errors: [] });

  const handleBulkImport = async () => {
    if (!inputText.trim()) {
      alert('Please enter items to import.');
      return;
    }

    setIsImporting(true);
    setResults({ success: 0, failed: 0, skipped: 0, errors: [] });

    const lines = inputText.trim().split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        const parts = line.split(',').map(p => p.trim());
        const title = parts[0];
        const type = (parts[1] || 'movie') as MediaType;
        const year = parts[2] ? parseInt(parts[2]) : new Date().getFullYear();

        if (!title) {
          setResults(prev => ({
            ...prev,
            failed: prev.failed + 1,
            errors: [...prev.errors, `Skipped empty line`]
          }));
          continue;
        }

        // Check for duplicates
        const duplicate = items.find(
          existingItem => existingItem.title.toLowerCase() === title.toLowerCase() && existingItem.type === type
        );

        if (duplicate) {
          setResults(prev => ({
            ...prev,
            skipped: prev.skipped + 1,
            errors: [...prev.errors, `Skipped duplicate: ${title} (${type})`]
          }));
          continue;
        }

        const newItem = {
          type,
          title,
          description: '',
          category: '',
          genres: [] as string[],
          poster: '',
          banner: '',
          releaseYear: year,
          status: 'planned' as MediaStatus,
          personalRating: 0,
          personalReview: '',
          whyItMattered: '',
          isFavorite: false,
          language: 'English',
          runtime: 0,
          tags: [] as string[],
          collections: [] as string[],
          watchHistory: [] as any[],
        };

        await addItem(newItem);
        setResults(prev => ({ ...prev, success: prev.success + 1 }));
      } catch (error) {
        console.error('Failed to import:', line, error);
        setResults(prev => ({
          ...prev,
          failed: prev.failed + 1,
          errors: [...prev.errors, `Failed to import: ${line}`]
        }));
      }
    }

    setIsImporting(false);
    setInputText('');
  };

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffffff', marginBottom: '16px' }}>
        Bulk Import
      </h1>
      <p style={{ color: '#9ca3af', marginBottom: '24px' }}>
        Import multiple items at once using a simple format
      </p>

      <div style={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
        <h2 style={{ color: '#ffffff', marginBottom: '16px' }}>Format</h2>
        <p style={{ color: '#9ca3af', marginBottom: '8px', fontSize: '14px' }}>
          Enter one item per line in the format: <code style={{ backgroundColor: '#262626', padding: '4px 8px', borderRadius: '4px' }}>Title, Type, Year</code>
        </p>
        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
          Example: <code style={{ backgroundColor: '#262626', padding: '4px 8px', borderRadius: '4px' }}>The Matrix, movie, 1999</code>
        </p>
        <p style={{ color: '#6b7280', fontSize: '14px' }}>
          Types: movie, anime, series, game, music (default: movie)
        </p>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="The Matrix, movie, 1999&#10;Attack on Titan, anime, 2013&#10;The Witcher 3, game, 2015"
          rows={10}
          disabled={isImporting}
          style={{
            width: '100%',
            padding: '16px',
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            borderRadius: '8px',
            outline: 'none',
            fontFamily: 'monospace',
            fontSize: '14px',
            resize: 'vertical',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          onClick={handleBulkImport}
          disabled={isImporting || !inputText.trim()}
          style={{
            backgroundColor: isImporting || !inputText.trim() ? '#1e293b' : '#10b981',
            color: '#ffffff',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: isImporting || !inputText.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          {isImporting ? 'Importing...' : 'Import Items'}
        </button>

        <button
          onClick={() => {
            setInputText('');
            setResults({ success: 0, failed: 0, skipped: 0, errors: [] });
          }}
          disabled={isImporting}
          style={{
            backgroundColor: '#262626',
            border: '1px solid #333333',
            color: '#ffffff',
            padding: '12px 24px',
            borderRadius: '8px',
            fontSize: '14px',
            cursor: isImporting ? 'not-allowed' : 'pointer',
          }}
        >
          Clear
        </button>
      </div>

      {results.success > 0 || results.failed > 0 || results.skipped > 0 ? (
        <div style={{ marginTop: '24px', backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ color: '#ffffff', marginBottom: '16px' }}>Import Results</h2>
          <div style={{ display: 'flex', gap: '24px', marginBottom: '16px', flexWrap: 'wrap' }}>
            <div style={{ color: '#10b981', fontSize: '16px', fontWeight: '600' }}>
              ✓ {results.success} successful
            </div>
            {results.failed > 0 && (
              <div style={{ color: '#ef4444', fontSize: '16px', fontWeight: '600' }}>
                ✗ {results.failed} failed
              </div>
            )}
            {results.skipped > 0 && (
              <div style={{ color: '#f59e0b', fontSize: '16px', fontWeight: '600' }}>
                ⊘ {results.skipped} skipped (duplicates)
              </div>
            )}
          </div>
          {results.errors.length > 0 && (
            <div>
              <div style={{ color: '#9ca3af', marginBottom: '8px', fontSize: '14px' }}>Details:</div>
              {results.errors.map((error, index) => (
                <div key={index} style={{ color: '#ef4444', fontSize: '14px', marginBottom: '4px' }}>
                  {error}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
