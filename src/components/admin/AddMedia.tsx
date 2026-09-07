'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Loader2, Film, Tv, Gamepad2, Music } from 'lucide-react';
import { MediaType } from '@/types/media';

interface SearchResult {
  id: string;
  title: string;
  year: number;
  type: MediaType;
  poster: string;
  provider: string;
  providerId: string | number;
  matchScore: number;
}

interface AddMediaProps {
  onImport: (result: SearchResult) => void;
  onCancel: () => void;
}

export default function AddMedia({ onImport, onCancel }: AddMediaProps) {
  const [step, setStep] = useState<'type' | 'search' | 'results'>('type');
  const [selectedType, setSelectedType] = useState<MediaType | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTypeSelect = (type: MediaType) => {
    setSelectedType(type);
    setStep('search');
  };

  const handleSearch = async () => {
    if (!query.trim() || !selectedType) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query)}&type=${selectedType}`
      );
      const data = await response.json();

      if (data.results) {
        setResults(data.results);
        setStep('results');
      } else {
        setError('No results found');
      }
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = (result: SearchResult) => {
    onImport(result);
  };

  const reset = () => {
    setStep('type');
    setSelectedType(null);
    setQuery('');
    setResults([]);
    setError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-primary)]">
          <h2 
            className="font-bold text-[var(--text-primary)]"
            style={{ 
              fontSize: 'var(--font-size-heading-lg)',
              fontFamily: 'var(--font-heading)'
            }}
          >
            Add to Archive
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-[var(--bg-elevated)] rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {step === 'type' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p 
                className="text-[var(--text-secondary)] mb-6"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                What type of media would you like to add?
              </p>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { type: 'movie' as MediaType, icon: Film, label: 'Movie' },
                  { type: 'anime' as MediaType, icon: Tv, label: 'Anime' },
                  { type: 'series' as MediaType, icon: Tv, label: 'Series' },
                  { type: 'game' as MediaType, icon: Gamepad2, label: 'Game' },
                ].map((item) => (
                  <button
                    key={item.type}
                    onClick={() => handleTypeSelect(item.type)}
                    className="flex flex-col items-center gap-3 p-6 bg-[var(--bg-elevated)] border border-[var(--border-primary)] hover:border-[var(--border-secondary)] rounded-xl transition-all"
                  >
                    <item.icon className="w-8 h-8 text-[var(--color-primary-500)]" />
                    <span 
                      className="font-semibold text-[var(--text-primary)]"
                      style={{ fontFamily: 'var(--font-body)' }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'search' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <button
                onClick={reset}
                className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
              >
                <X className="w-4 h-4" />
                Back
              </button>

              <p 
                className="text-[var(--text-secondary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Search for {selectedType}
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Enter title..."
                  className="flex-1 px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-secondary)]"
                  style={{ fontFamily: 'var(--font-body)' }}
                />
                <button
                  onClick={handleSearch}
                  disabled={loading || !query.trim()}
                  className="px-6 py-3 bg-[var(--color-primary-500)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Search
                </button>
              </div>

              {error && (
                <p className="mt-4 text-red-400 text-sm">{error}</p>
              )}
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <button
                onClick={reset}
                className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-6 transition-colors"
              >
                <X className="w-4 h-4" />
                New Search
              </button>

              <p 
                className="text-[var(--text-secondary)] mb-4"
                style={{ 
                  fontSize: 'var(--font-size-body-md)',
                  fontFamily: 'var(--font-body)'
                }}
              >
                Found {results.length} results for "{query}"
              </p>

              {results.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-4" />
                  <p 
                    className="text-[var(--text-secondary]"
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    No results found. Try a different search term.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map((result) => (
                    <div
                      key={result.id}
                      className="flex items-center gap-4 p-4 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-xl hover:border-[var(--border-secondary)] transition-colors"
                    >
                      <img
                        src={result.poster}
                        alt={result.title}
                        className="w-16 h-24 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 
                          className="font-semibold text-[var(--text-primary)] truncate"
                          style={{ fontFamily: 'var(--font-body)' }}
                        >
                          {result.title}
                        </h3>
                        <p 
                          className="text-sm text-[var(--text-secondary]"
                          style={{ fontFamily: 'var(--font-body)' }}
                        >
                          {result.year} • {result.type}
                        </p>
                        <p 
                          className="text-xs text-[var(--text-tertiary]"
                          style={{ fontFamily: 'var(--font-body)' }}
                        >
                          Source: {result.provider}
                        </p>
                      </div>
                      <button
                        onClick={() => handleImport(result)}
                        className="px-4 py-2 bg-[var(--color-primary-500)] text-white rounded-lg font-semibold hover:opacity-90 transition-opacity text-sm"
                        style={{ fontFamily: 'var(--font-body)' }}
                      >
                        Import
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
