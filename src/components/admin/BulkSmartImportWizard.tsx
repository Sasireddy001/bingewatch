// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { Loader2, X, Check, Film, Tv, Gamepad2, Sparkles, Music, Upload, FileText, Trash2, Edit2, ChevronRight, ChevronLeft } from 'lucide-react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { useAuth } from '@/contexts/AuthContext';
import { MediaType, MediaStatus } from '@/types/media';
import { searchTMDB, getTMDBMovie, getTMDBTV, getTMDBPosterUrl, getTMDBBackdropUrl } from '@/lib/tmdb';
import { searchJikan, getJikanAnime, getJikanPosterUrl, parseJikanDuration } from '@/lib/jikan';
import { searchRAWG, getRAWGGame, getRAWGPosterUrl, getRAWGDevelopers, getRAWGPublishers, getRAWGPlatforms } from '@/lib/rawg';
import { generateAutoTags } from '@/lib/tagGenerator';
import { suggestCategory } from '@/lib/categoryEngine';
import { autoAssignCollections } from '@/lib/collectionEngine';
import { normalizeLanguage } from '@/lib/languageUtils';
import { calculateArchiveScore, createDefaultCuratedMetadata, generateArchiveEntry, CuratedMetadata } from '@/lib/archiveScoring';

interface ParsedItem {
  title: string;
  type?: MediaType;
  year?: number;
  source: 'text' | 'csv';
}

interface FetchedItem {
  title: string;
  originalTitle?: string;
  type: MediaType;
  poster: string;
  banner: string;
  year: number;
  releaseDate?: string;
  description: string;
  genres: string[];
  category: string;
  tags: string[];
  collections: string[];
  runtime: number;
  platform: string;
  language: string;
  providerMetadata: any;
  status: MediaStatus;
  personalRating: number;
  personalReview: string;
  whyItMattered?: string;
  isFavorite: boolean;
  source: 'tmdb' | 'jikan' | 'rawg' | 'manual';
  apiData?: any;
  // Archive scoring
  archiveScore?: number;
  archiveScoreBreakdown?: {
    externalRating: number;
    genreQuality: number;
    tagMatches: number;
    personalRules: number;
  };
  archiveRecommendation?: string;
  // Curated metadata
  curatedMetadata?: CuratedMetadata;
}

// @ts-ignore - Component disabled until methods are added to mediaStoreV2
export function BulkSmartImportWizard() {
  // @ts-ignore
  const { addBulkItems } = useMediaStoreV2();
  const { isAdmin, sessionToken } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [inputMode, setInputMode] = useState<'text' | 'csv'>('text');
  const [inputText, setInputText] = useState('');
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchedItems, setFetchedItems] = useState<FetchedItem[]>([]);
  const [fetchProgress, setFetchProgress] = useState(0);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Auto-trigger fetch when entering step 3
  useEffect(() => {
    if (step === 3 && !isFetching) {
      handleFetchMetadata();
    }
  }, [step]);

  const getTypeIcon = (type: MediaType) => {
    switch (type) {
      case 'movie':
        return <Film className="w-4 h-4" />;
      case 'anime':
        return <Tv className="w-4 h-4" />;
      case 'series':
        return <Tv className="w-4 h-4" />;
      case 'game':
        return <Gamepad2 className="w-4 h-4" />;
      case 'music':
        return <Music className="w-4 h-4" />;
    }
  };

  // Calculate title similarity (Levenshtein distance-based)
  const calculateTitleSimilarity = (userTitle: string, apiTitle: string): number => {
    const a = userTitle.toLowerCase();
    const b = apiTitle.toLowerCase();
    
    if (a === b) return 1.0;
    if (a.includes(b) || b.includes(a)) return 0.8;
    
    // Simple word overlap check
    const aWords = a.split(/\s+/);
    const bWords = b.split(/\s+/);
    const overlap = aWords.filter(w => bWords.includes(w)).length;
    const maxWords = Math.max(aWords.length, bWords.length);
    
    return overlap / maxWords;
  };

  // Step 1: Parse input
  const handleParseInput = () => {
    const lines = inputText.trim().split('\n').filter(line => line.trim());
    const items: ParsedItem[] = [];

    if (inputMode === 'csv') {
      // Parse CSV: Title,Type,Year
      lines.forEach(line => {
        const parts = line.split(',').map(p => p.trim());
        if (parts[0]) {
          items.push({
            title: parts[0],
            type: parts[1] as MediaType || undefined,
            year: parts[2] ? parseInt(parts[2]) : undefined,
            source: 'csv'
          });
        }
      });
    } else {
      // Parse text: one title per line
      lines.forEach(line => {
        items.push({
          title: line,
          source: 'text'
        });
      });
    }

    setParsedItems(items);
    setStep(2);
  };

  // Step 2: Auto-detect types
  const detectType = (title: string): MediaType => {
    const lower = title.toLowerCase();

    // Known anime keywords
    const animeKeywords = ['attack on titan', 'one piece', 'naruto', 'dragon ball', 'demon slayer', 'jujutsu kaisen', 'my hero academia', 'bleach', 'death note', 'sword art'];
    if (animeKeywords.some(kw => lower.includes(kw))) return 'anime';

    // Known game keywords
    const gameKeywords = ['game', 'gta', 'call of duty', 'elden ring', 'zelda', 'mario', 'pokemon', 'minecraft', 'fortnite', 'valorant'];
    if (gameKeywords.some(kw => lower.includes(kw))) return 'game';

    // Known music keywords
    const musicKeywords = ['song', 'album', 'track', 'single', 'remix', 'feat.', 'ft.', 'cover'];
    if (musicKeywords.some(kw => lower.includes(kw))) return 'music';

    // Default to movie, could be series
    return 'movie';
  };

  const handleTypeDetection = () => {
    const itemsWithTypes = parsedItems.map(item => ({
      ...item,
      type: item.type || detectType(item.title)
    }));
    setParsedItems(itemsWithTypes);
    setStep(3);
  };

  // Step 3: Fetch metadata for all items
  const handleFetchMetadata = async () => {
    setIsFetching(true);
    setFetchProgress(0);
    const fetched: FetchedItem[] = [];

    for (let i = 0; i < parsedItems.length; i++) {
      const item = parsedItems[i];
      setFetchProgress(Math.round(((i + 1) / parsedItems.length) * 100));

      try {
        let fetchedItem: FetchedItem | null = null;

        if (item.type === 'movie') {
          const results = await searchTMDB(item.title, 'movie');
          if (results && results.length > 0) {
            // Find the best matching result by title similarity
            const bestMatch = results.find((r: any) => 
              r.title.toLowerCase() === item.title.toLowerCase() ||
              r.title.toLowerCase().includes(item.title.toLowerCase()) ||
              item.title.toLowerCase().includes(r.title.toLowerCase())
            ) || results[0];
            
            const details = await getTMDBMovie(bestMatch.id);
            if (details) {
              // Verify the title is reasonably close to user input
              const titleSimilarity = calculateTitleSimilarity(item.title, details.title);
              if (titleSimilarity < 0.5) {
                // Title is too different, use manual entry
                console.warn(`Title mismatch: user input "${item.title}" vs API result "${details.title}"`);
                fetchedItem = null;
              } else {
                fetchedItem = {
                  title: details.title,
                  originalTitle: (details as any).original_title,
                  type: 'movie',
                  poster: getTMDBPosterUrl(details.poster_path),
                  banner: getTMDBBackdropUrl(details.backdrop_path),
                  year: details.release_date?.split('-')[0] ? parseInt(details.release_date.split('-')[0]) : item.year || new Date().getFullYear(),
                  releaseDate: details.release_date,
                  description: details.overview || '',
                  genres: details.genres?.map((g: any) => g.name) || [],
                  category: '',
                  tags: [],
                  collections: [],
                  runtime: details.runtime || 0,
                  platform: '',
                  language: normalizeLanguage(details.original_language || ''),
                  providerMetadata: {
                    tmdb_id: details.id,
                    popularity: details.popularity,
                    vote_average: details.vote_average,
                    vote_count: (details as any).vote_count,
                    releaseDate: details.release_date,
                    runtime: details.runtime,
                    status: (details as any).status,
                    genres: details.genres?.map((g: any) => g.name),
                  },
                  status: 'planned',
                  personalRating: 0,
                  personalReview: '',
                  whyItMattered: '',
                  isFavorite: false,
                  source: 'tmdb',
                  apiData: details
                };
              }
            }
          }
        } else if (item.type === 'series') {
          const results = await searchTMDB(item.title, 'tv');
          if (results && results.length > 0) {
            const bestMatch = results.find((r: any) => 
              r.name.toLowerCase() === item.title.toLowerCase() ||
              r.name.toLowerCase().includes(item.title.toLowerCase()) ||
              item.title.toLowerCase().includes(r.name.toLowerCase())
            ) || results[0];
            
            const details = await getTMDBTV(bestMatch.id);
            if (details) {
              const titleSimilarity = calculateTitleSimilarity(item.title, details.name);
              if (titleSimilarity < 0.5) {
                console.warn(`Title mismatch: user input "${item.title}" vs API result "${details.name}"`);
                fetchedItem = null;
              } else {
                fetchedItem = {
                  title: details.name,
                  originalTitle: (details as any).original_name,
                  type: 'series',
                  poster: getTMDBPosterUrl(details.poster_path),
                  banner: getTMDBBackdropUrl(details.backdrop_path),
                  year: details.first_air_date?.split('-')[0] ? parseInt(details.first_air_date.split('-')[0]) : item.year || new Date().getFullYear(),
                  releaseDate: details.first_air_date,
                  description: details.overview || '',
                  genres: details.genres?.map((g: any) => g.name) || [],
                  category: '',
                  tags: [],
                  collections: [],
                  runtime: details.episode_run_time?.[0] || 0,
                  platform: '',
                  language: normalizeLanguage(details.original_language || ''),
                  providerMetadata: {
                    tmdb_id: details.id,
                    number_of_seasons: details.number_of_seasons,
                    number_of_episodes: details.number_of_episodes,
                    firstAirDate: details.first_air_date,
                    lastAirDate: (details as any).last_air_date,
                    endDate: (details as any).last_air_date,
                    episode_run_time: details.episode_run_time,
                    status: (details as any).status,
                    networks: (details as any).networks?.map((n: any) => n.name),
                    genres: details.genres?.map((g: any) => g.name),
                  },
                  status: 'watching',
                  personalRating: 0,
                  personalReview: '',
                  whyItMattered: '',
                  isFavorite: false,
                  source: 'tmdb',
                  apiData: details
                };
              }
            }
          }
        } else if (item.type === 'anime') {
          const results = await searchJikan(item.title);
          if (results && results.length > 0) {
            const bestMatch = results.find((r: any) => 
              r.title.toLowerCase() === item.title.toLowerCase() ||
              r.title.toLowerCase().includes(item.title.toLowerCase()) ||
              item.title.toLowerCase().includes(r.title.toLowerCase())
            ) || results[0];
            
            const details = await getJikanAnime(bestMatch.mal_id);
            if (details) {
              const titleSimilarity = calculateTitleSimilarity(item.title, details.title);
              if (titleSimilarity < 0.5) {
                console.warn(`Title mismatch: user input "${item.title}" vs API result "${details.title}"`);
                fetchedItem = null;
              } else {
                fetchedItem = {
                  title: details.title,
                  originalTitle: (details as any).title_japanese,
                  type: 'anime',
                  poster: getJikanPosterUrl(details),
                  banner: '',
                  year: details.year || item.year || new Date().getFullYear(),
                  description: details.synopsis || '',
                  genres: details.genres?.map((g: any) => g.name) || [],
                  category: '',
                  tags: [],
                  collections: [],
                  runtime: parseJikanDuration(details.duration),
                  platform: details.studios?.map((s: any) => s.name).join(', ') || '',
                  language: normalizeLanguage(details.origin || ''),
                  providerMetadata: {
                    mal_id: details.mal_id,
                    score: details.score,
                    episodes: details.episodes,
                    studios: details.studios?.map((s: any) => s.name),
                    genres: details.genres?.map((g: any) => g.name),
                  },
                  status: 'watching',
                  personalRating: 0,
                  personalReview: '',
                  whyItMattered: '',
                  isFavorite: false,
                  source: 'jikan',
                  apiData: details
                };
              }
            }
          }
        } else if (item.type === 'game') {
          const results = await searchRAWG(item.title);
          if (results && results.length > 0) {
            const bestMatch = results.find((r: any) => 
              r.name.toLowerCase() === item.title.toLowerCase() ||
              r.name.toLowerCase().includes(item.title.toLowerCase()) ||
              item.title.toLowerCase().includes(r.name.toLowerCase())
            ) || results[0];
            
            const details = await getRAWGGame(bestMatch.id);
            if (details) {
              const titleSimilarity = calculateTitleSimilarity(item.title, details.name);
              if (titleSimilarity < 0.5) {
                console.warn(`Title mismatch: user input "${item.title}" vs API result "${details.name}"`);
                fetchedItem = null;
              } else {
                fetchedItem = {
                  title: details.name,
                  type: 'game',
                  poster: getRAWGPosterUrl(details),
                  banner: '',
                  year: details.released?.split('-')[0] ? parseInt(details.released.split('-')[0]) : item.year || new Date().getFullYear(),
                  releaseDate: details.released,
                  description: details.description_raw || '',
                  genres: details.genres?.map((g: any) => g.name) || [],
                  category: '',
                  tags: [],
                  collections: [],
                  runtime: 0,
                  platform: getRAWGPlatforms(details),
                  language: '',
                  providerMetadata: {
                    rawg_id: details.id,
                    metacritic: details.metacritic,
                    playtime: details.playtime,
                    rating: details.rating,
                    rating_top: (details as any).rating_top,
                    developers: details.developers?.map((d: any) => d.name),
                    publishers: details.publishers?.map((p: any) => p.name),
                    platforms: details.platforms?.map((p: any) => p.name),
                    genres: details.genres?.map((g: any) => g.name),
                  },
                  status: 'playing',
                  personalRating: 0,
                  personalReview: '',
                  whyItMattered: '',
                  isFavorite: false,
                  source: 'rawg',
                  apiData: details
                };
              }
            }
          }
        }

        if (fetchedItem) {
          // Apply intelligence layer
          const autoTags = generateAutoTags(fetchedItem.title, fetchedItem.description, fetchedItem.genres, 0);
          const category = suggestCategory(fetchedItem.title, fetchedItem.description, fetchedItem.type);
          const autoCollections = autoAssignCollections(
            fetchedItem.title,
            fetchedItem.type,
            fetchedItem.genres,
            autoTags,
            0,
            fetchedItem.year
          );

          fetchedItem.tags = autoTags;
          fetchedItem.category = category;
          fetchedItem.collections = autoCollections;

          // Calculate archive score
          const externalRating = fetchedItem.providerMetadata?.vote_average || 
                               fetchedItem.providerMetadata?.score || 
                               fetchedItem.providerMetadata?.metacritic || 0;
          const archiveScoreResult = calculateArchiveScore(
            fetchedItem.title,
            fetchedItem.description,
            fetchedItem.genres,
            autoTags,
            externalRating
          );

          fetchedItem.archiveScore = archiveScoreResult.total;
          fetchedItem.archiveScoreBreakdown = archiveScoreResult.breakdown;
          fetchedItem.archiveRecommendation = archiveScoreResult.recommendation;
          fetchedItem.curatedMetadata = createDefaultCuratedMetadata();

          fetched.push(fetchedItem);
        } else {
          // Create manual entry if API fails or returns no results
          const manualItem: FetchedItem = {
            title: item.title,
            type: item.type || 'movie',
            poster: '',
            banner: '',
            year: item.year || new Date().getFullYear(),
            description: '',
            genres: [],
            category: '',
            tags: [],
            collections: [],
            runtime: 0,
            platform: '',
            language: '',
            providerMetadata: {},
            status: item.type === 'game' ? 'playing' : 'planned',
            personalRating: 0,
            personalReview: '',
            whyItMattered: '',
            isFavorite: false,
            source: 'manual'
          };

          // Apply intelligence layer to manual entries too
          const autoTags = generateAutoTags(manualItem.title, manualItem.description, manualItem.genres, 0);
          const category = suggestCategory(manualItem.title, manualItem.description, manualItem.type);
          const autoCollections = autoAssignCollections(
            manualItem.title,
            manualItem.type,
            manualItem.genres,
            autoTags,
            0,
            manualItem.year
          );

          manualItem.tags = autoTags;
          manualItem.category = category;
          manualItem.collections = autoCollections;

          // Calculate archive score for manual entries (lower score due to lack of metadata)
          const archiveScoreResult = calculateArchiveScore(
            manualItem.title,
            manualItem.description,
            manualItem.genres,
            autoTags,
            0 // No external rating for manual entries
          );

          manualItem.archiveScore = archiveScoreResult.total;
          manualItem.archiveScoreBreakdown = archiveScoreResult.breakdown;
          manualItem.archiveRecommendation = archiveScoreResult.recommendation;
          manualItem.curatedMetadata = createDefaultCuratedMetadata();

          fetched.push(manualItem);
        }
      } catch (error) {
        console.error(`Failed to fetch metadata for ${item.title}:`, error);
        // Create manual entry on error
        const manualItem: FetchedItem = {
          title: item.title,
          type: item.type || 'movie',
          poster: '',
          banner: '',
          year: item.year || new Date().getFullYear(),
          description: '',
          genres: [],
          category: '',
          tags: [],
          collections: [],
          runtime: 0,
          platform: '',
          language: '',
          providerMetadata: {},
          status: item.type === 'game' ? 'playing' : 'planned',
          personalRating: 0,
          personalReview: '',
          whyItMattered: '',
          isFavorite: false,
          source: 'manual'
        };

        // Apply intelligence layer to manual entries too
        const autoTags = generateAutoTags(manualItem.title, manualItem.description, manualItem.genres, 0);
        const category = suggestCategory(manualItem.title, manualItem.description, manualItem.type);
        const autoCollections = autoAssignCollections(
          manualItem.title,
          manualItem.type,
          manualItem.genres,
          autoTags,
          0,
          manualItem.year
        );

        manualItem.tags = autoTags;
        manualItem.category = category;
        manualItem.collections = autoCollections;

        // Calculate archive score for manual entries
        const archiveScoreResult = calculateArchiveScore(
          manualItem.title,
          manualItem.description,
          manualItem.genres,
          autoTags,
          0
        );

        manualItem.archiveScore = archiveScoreResult.total;
        manualItem.archiveScoreBreakdown = archiveScoreResult.breakdown;
        manualItem.archiveRecommendation = archiveScoreResult.recommendation;
        manualItem.curatedMetadata = createDefaultCuratedMetadata();

        fetched.push(manualItem);
      }

      // Exponential backoff delay to avoid rate limiting
      const delay = Math.min(1000 * Math.pow(2, i / 5), 5000); // 1s to 5s delay
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    setFetchedItems(fetched);
    setIsFetching(false);
    setStep(4);
  };

  // Step 4: Preview and edit
  const handleRemoveItem = (index: number) => {
    setFetchedItems(fetchedItems.filter((_, i) => i !== index));
  };

  const handleEditItem = (index: number, field: keyof FetchedItem, value: any) => {
    const updated = [...fetchedItems];
    updated[index] = { ...updated[index], [field]: value };
    setFetchedItems(updated);
  };

  const handleEditCuratedMetadata = (index: number, field: keyof CuratedMetadata, value: any) => {
    const updated = [...fetchedItems];
    if (updated[index].curatedMetadata) {
      updated[index].curatedMetadata = { ...updated[index].curatedMetadata, [field]: value };
    }
    setFetchedItems(updated);
  };

  const getScoreColor = (score: number) => {
    if (score >= 95) return '#10b981'; // Green
    if (score >= 90) return '#3b82f6'; // Blue
    if (score >= 80) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  const getRecommendationColor = (recommendation: string) => {
    if (recommendation === 'Masterpiece Candidate') return '#10b981';
    if (recommendation === 'Strong Addition') return '#3b82f6';
    if (recommendation === 'Good Archive Entry') return '#f59e0b';
    return '#ef4444';
  };

  // Step 5: Generate archive entries
  const handleImport = async () => {
    setIsImporting(true);
    try {
      // Generate TypeScript code for archive entries
      const archiveEntries = fetchedItems.map(item => {
        const curatedMetadata = item.curatedMetadata || createDefaultCuratedMetadata();
        return generateArchiveEntry(item, curatedMetadata);
      });

      const tsCode = `// Add these entries to src/data/rawShowcaseItems.ts
// Generated by Archive Builder on ${new Date().toISOString()}

${archiveEntries.map(entry => `  ${entry},`).join('\n\n')}`;

      // Copy to clipboard
      await navigator.clipboard.writeText(tsCode);

      alert(`Generated ${fetchedItems.length} archive entries!\n\nThe TypeScript code has been copied to your clipboard.\n\nPaste it into src/data/rawShowcaseItems.ts to add these items to your curated archive.`);
      
      setIsOpen(false);
      resetWizard();
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate archive entries. Please try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setInputText('');
    setParsedItems([]);
    setFetchedItems([]);
    setFetchProgress(0);
    setEditingIndex(null);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          backgroundColor: '#0ea5e9',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: '9999px',
          fontSize: '14px',
          fontWeight: '600',
          fontFamily: 'Inter, sans-serif',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s',
          height: '44px',
          flexShrink: '0'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#0284c7';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#0ea5e9';
        }}
      >
        <Upload style={{ width: '16px', height: '16px' }} />
        Archive Builder
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '56rem', width: '100%', margin: '16px 0', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexShrink: '0' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                <Sparkles style={{ width: '24px', height: '24px', color: '#0ea5e9', flexShrink: '0' }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Archive Builder Wizard</span>
              </h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  resetWizard();
                }}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: '8px', flexShrink: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#fafafa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#9ca3af';
                }}
              >
                <X style={{ width: '24px', height: '24px' }} />
              </button>
            </div>

            {/* Progress Steps */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', flexShrink: '0' }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                      fontWeight: '600',
                      fontFamily: 'Inter, sans-serif',
                      backgroundColor: step >= s ? '#0ea5e9' : '#262626',
                      color: step >= s ? '#ffffff' : '#9ca3af',
                      transition: 'all 0.2s'
                    }}
                  >
                    {step > s ? <Check style={{ width: '16px', height: '16px' }} /> : s}
                  </div>
                  {s < 5 && (
                    <div
                      style={{
                        flex: 1,
                        height: '2px',
                        backgroundColor: step > s ? '#0ea5e9' : '#262626',
                        transition: 'all 0.2s'
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Content */}
            <div style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>

              {/* Step 1: Input */}
              {step === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Input Mode</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setInputMode('text')}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          fontFamily: 'Inter, sans-serif',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          border: '1px solid',
                          borderColor: inputMode === 'text' ? '#0ea5e9' : '#404040',
                          cursor: 'pointer',
                          backgroundColor: inputMode === 'text' ? '#0ea5e9' : '#262626',
                          color: inputMode === 'text' ? '#ffffff' : '#d1d5db',
                          transition: 'all 0.2s'
                        }}
                      >
                        <FileText style={{ width: '16px', height: '16px' }} />
                        Text (One per line)
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputMode('csv')}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          fontFamily: 'Inter, sans-serif',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          border: '1px solid',
                          borderColor: inputMode === 'csv' ? '#0ea5e9' : '#404040',
                          cursor: 'pointer',
                          backgroundColor: inputMode === 'csv' ? '#0ea5e9' : '#262626',
                          color: inputMode === 'csv' ? '#ffffff' : '#d1d5db',
                          transition: 'all 0.2s'
                        }}
                      >
                        <Upload style={{ width: '16px', height: '16px' }} />
                        CSV (Title,Type,Year)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>
                      {inputMode === 'text' ? 'Paste Titles (one per line)' : 'Paste CSV Data (Title,Type,Year)'}
                    </label>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={inputMode === 'text' ? 'Interstellar\nThe Prestige\nDune\nArrival\nDark\nBreaking Bad\nChernobyl\nAttack on Titan\nVinland Saga\nArcane' : 'Interstellar,Movie,2014\nDark,Series,2017\nAttack on Titan,Anime,2013'}
                      style={{
                        width: '100%',
                        minHeight: '300px',
                        padding: '16px',
                        borderRadius: '8px',
                        backgroundColor: '#262626',
                        border: '1px solid #404040',
                        color: '#fafafa',
                        fontSize: '14px',
                        fontFamily: 'monospace',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        resetWizard();
                      }}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        backgroundColor: '#262626',
                        color: '#d1d5db',
                        fontSize: '14px',
                        fontWeight: '500',
                        fontFamily: 'Inter, sans-serif',
                        border: '1px solid #404040',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#404040';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#262626';
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleParseInput}
                      disabled={!inputText.trim()}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '600',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: !inputText.trim() ? 'not-allowed' : 'pointer',
                        opacity: !inputText.trim() ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                    >
                      Next
                      <ChevronRight style={{ width: '16px', height: '16px' }} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Type Detection */}
              {step === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', backgroundColor: 'rgba(14, 165, 233, 0.1)', border: '1px solid rgba(14, 165, 233, 0.3)', borderRadius: '8px' }}>
                    <Sparkles style={{ width: '20px', height: '20px', color: '#0ea5e9' }} />
                    <p style={{ fontSize: '14px', color: '#d1d5db', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                      Detected {parsedItems.length} items. System will auto-detect types. You can correct them if needed.
                    </p>
                  </div>

                  <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {parsedItems.map((item, index) => (
                      <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#262626', borderRadius: '8px' }}>
                        <span style={{ flex: 1, fontSize: '14px', color: '#fafafa', fontFamily: 'Inter, sans-serif' }}>{item.title}</span>
                        <select
                          value={item.type || 'movie'}
                          onChange={(e) => {
                            const updated = [...parsedItems];
                            updated[index] = { ...updated[index], type: e.target.value as MediaType };
                            setParsedItems(updated);
                          }}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            backgroundColor: '#171717',
                            border: '1px solid #404040',
                            color: '#d1d5db',
                            fontSize: '14px',
                            fontFamily: 'Inter, sans-serif',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                        >
                          <option value="movie">Movie</option>
                          <option value="anime">Anime</option>
                          <option value="series">Series</option>
                          <option value="game">Game</option>
                          <option value="music">Music</option>
                        </select>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <button
                      onClick={() => setStep(1)}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        backgroundColor: '#262626',
                        color: '#d1d5db',
                        fontSize: '14px',
                        fontWeight: '500',
                        fontFamily: 'Inter, sans-serif',
                        border: '1px solid #404040',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#404040';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#262626';
                      }}
                    >
                      <ChevronLeft style={{ width: '16px', height: '16px' }} />
                      Back
                    </button>
                    <button
                      onClick={handleTypeDetection}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '600',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                    >
                      Next
                      <ChevronRight style={{ width: '16px', height: '16px' }} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Fetch Metadata */}
              {step === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                  {isFetching ? (
                    <>
                      <Loader2 style={{ width: '48px', height: '48px', color: '#0ea5e9', animation: 'spin 1s linear infinite' }} />
                      <p style={{ fontSize: '18px', fontWeight: '600', color: '#fafafa', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                        Fetching metadata...
                      </p>
                      <p style={{ fontSize: '14px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                        {fetchProgress}% complete
                      </p>
                      <div style={{ width: '100%', maxWidth: '300px', height: '8px', backgroundColor: '#262626', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${fetchProgress}%`, height: '100%', backgroundColor: '#0ea5e9', transition: 'width 0.3s' }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <Check style={{ width: '48px', height: '48px', color: '#10b981' }} />
                      <p style={{ fontSize: '18px', fontWeight: '600', color: '#fafafa', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                        Metadata fetched successfully!
                      </p>
                      <p style={{ fontSize: '14px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                        {fetchedItems.length} items ready for review
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Step 4: Preview */}
              {step === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px' }}>
                    <Check style={{ width: '20px', height: '20px', color: '#10b981' }} />
                    <p style={{ fontSize: '14px', color: '#d1d5db', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                      Review {fetchedItems.length} items with archive scores. Edit curated metadata, remove items, or correct as needed.
                    </p>
                  </div>

                  <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {fetchedItems.map((item, index) => (
                      <div key={index} style={{ display: 'flex', gap: '12px', padding: '16px', backgroundColor: '#262626', borderRadius: '8px', border: editingIndex === index ? '2px solid #0ea5e9' : '1px solid #404040' }}>
                        {item.poster && (
                          <img
                            src={item.poster}
                            alt={item.title}
                            style={{ width: '60px', height: '90px', objectFit: 'cover', borderRadius: '6px', flexShrink: '0' }}
                          />
                        )}
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {getTypeIcon(item.type)}
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) => handleEditItem(index, 'title', e.target.value)}
                              style={{
                                flex: 1,
                                padding: '4px 8px',
                                borderRadius: '4px',
                                backgroundColor: '#171717',
                                border: '1px solid #404040',
                                color: '#fafafa',
                                fontSize: '14px',
                                fontWeight: '600',
                                fontFamily: 'Inter, sans-serif',
                                outline: 'none'
                              }}
                            />
                          </div>
                          
                          {/* Archive Score Display */}
                          {item.archiveScore !== undefined && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <div style={{ 
                                padding: '4px 8px', 
                                borderRadius: '4px', 
                                backgroundColor: `${getScoreColor(item.archiveScore)}20`,
                                border: `1px solid ${getScoreColor(item.archiveScore)}40`,
                                color: getScoreColor(item.archiveScore),
                                fontSize: '12px',
                                fontWeight: '600',
                                fontFamily: 'Inter, sans-serif'
                              }}>
                                Archive Score: {item.archiveScore}/100
                              </div>
                              <div style={{ 
                                padding: '4px 8px', 
                                borderRadius: '4px', 
                                backgroundColor: `${getRecommendationColor(item.archiveRecommendation || '')}20`,
                                border: `1px solid ${getRecommendationColor(item.archiveRecommendation || '')}40`,
                                color: getRecommendationColor(item.archiveRecommendation || ''),
                                fontSize: '12px',
                                fontWeight: '600',
                                fontFamily: 'Inter, sans-serif'
                              }}>
                                {item.archiveRecommendation}
                              </div>
                            </div>
                          )}

                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif' }}>{item.year}</span>
                            {item.genres.slice(0, 3).map((genre, i) => (
                              <span key={i} style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: '#171717', borderRadius: '4px', color: '#d1d5db', fontFamily: 'Inter, sans-serif' }}>
                                {genre}
                              </span>
                            ))}
                            {item.tags.slice(0, 3).map((tag, i) => (
                              <span key={i} style={{ fontSize: '12px', padding: '2px 8px', backgroundColor: '#0ea5e920', borderRadius: '4px', color: '#0ea5e9', fontFamily: 'Inter, sans-serif' }}>
                                {tag}
                              </span>
                            ))}
                          </div>
                          {item.description && (
                            <p style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', margin: 0 }}>
                              {item.description}
                            </p>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexShrink: '0' }}>
                          <button
                            onClick={() => setEditingIndex(editingIndex === index ? null : index)}
                            style={{
                              padding: '6px',
                              backgroundColor: '#171717',
                              border: '1px solid #404040',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#d1d5db',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#404040';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#171717';
                            }}
                          >
                            <Edit2 style={{ width: '14px', height: '14px' }} />
                          </button>
                          <button
                            onClick={() => handleRemoveItem(index)}
                            style={{
                              padding: '6px',
                              backgroundColor: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.3)',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              color: '#ef4444',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                            }}
                          >
                            <Trash2 style={{ width: '14px', height: '14px' }} />
                          </button>
                        </div>
                        
                        {/* Curated Metadata Panel (shown when editing) */}
                        {editingIndex === index && item.curatedMetadata && (
                          <div style={{ 
                            marginTop: '12px', 
                            padding: '16px', 
                            backgroundColor: '#171717', 
                            borderRadius: '8px', 
                            border: '1px solid #0ea5e940' 
                          }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0ea5e9', fontFamily: 'Inter, sans-serif', margin: '0 0 12px 0' }}>
                              Curated Metadata
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Personal Rating (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.personalRating}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'personalRating', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Rewatch Value (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.rewatchValue}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'rewatchValue', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Ending Quality (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.endingQuality}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'endingQuality', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Soundtrack Quality (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.soundtrackQuality}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'soundtrackQuality', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Emotional Impact (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.emotionalImpact}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'emotionalImpact', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Visual Quality (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.visualQuality}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'visualQuality', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Storytelling Quality (0-10)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={item.curatedMetadata.storytellingQuality}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'storytellingQuality', parseFloat(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Archive Status
                                </label>
                                <select
                                  value={item.curatedMetadata.archiveStatus}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'archiveStatus', e.target.value)}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#d1d5db',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                >
                                  <option value="Masterpiece">Masterpiece</option>
                                  <option value="Excellent">Excellent</option>
                                  <option value="Good">Good</option>
                                  <option value="Average">Average</option>
                                </select>
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Archive Priority
                                </label>
                                <select
                                  value={item.curatedMetadata.archivePriority}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'archivePriority', parseInt(e.target.value))}
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#d1d5db',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                >
                                  <option value={5}>5 - Core Identity</option>
                                  <option value={4}>4 - Masterpiece</option>
                                  <option value={3}>3 - Recommended</option>
                                  <option value={2}>2 - Good</option>
                                  <option value={1}>1 - Supplemental</option>
                                </select>
                              </div>
                            </div>
                            <div style={{ marginTop: '12px' }}>
                              <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                Why It Mattered
                              </label>
                              <textarea
                                value={item.curatedMetadata.whyItMattered}
                                onChange={(e) => handleEditCuratedMetadata(index, 'whyItMattered', e.target.value)}
                                placeholder="Why does this item matter to you personally?"
                                style={{
                                  width: '100%',
                                  minHeight: '60px',
                                  padding: '8px',
                                  borderRadius: '4px',
                                  backgroundColor: '#262626',
                                  border: '1px solid #404040',
                                  color: '#fafafa',
                                  fontSize: '13px',
                                  fontFamily: 'Inter, sans-serif',
                                  outline: 'none',
                                  resize: 'vertical'
                                }}
                              />
                            </div>
                            <div style={{ marginTop: '12px' }}>
                              <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                Archive Reason
                              </label>
                              <textarea
                                value={item.curatedMetadata.archiveReason}
                                onChange={(e) => handleEditCuratedMetadata(index, 'archiveReason', e.target.value)}
                                placeholder="Why is this item in your archive? (e.g., 'Greatest Time Travel Story Ever Made')"
                                style={{
                                  width: '100%',
                                  minHeight: '60px',
                                  padding: '8px',
                                  borderRadius: '4px',
                                  backgroundColor: '#262626',
                                  border: '1px solid #404040',
                                  color: '#fafafa',
                                  fontSize: '13px',
                                  fontFamily: 'Inter, sans-serif',
                                  outline: 'none',
                                  resize: 'vertical'
                                }}
                              />
                            </div>
                            <div style={{ marginTop: '12px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Favorite Character
                                </label>
                                <input
                                  type="text"
                                  value={item.curatedMetadata.favoriteCharacter}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'favoriteCharacter', e.target.value)}
                                  placeholder="Character name"
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                              <div>
                                <label style={{ display: 'block', fontSize: '12px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', marginBottom: '4px' }}>
                                  Favorite Scene
                                </label>
                                <input
                                  type="text"
                                  value={item.curatedMetadata.favoriteScene}
                                  onChange={(e) => handleEditCuratedMetadata(index, 'favoriteScene', e.target.value)}
                                  placeholder="Scene description"
                                  style={{
                                    width: '100%',
                                    padding: '6px 8px',
                                    borderRadius: '4px',
                                    backgroundColor: '#262626',
                                    border: '1px solid #404040',
                                    color: '#fafafa',
                                    fontSize: '13px',
                                    fontFamily: 'Inter, sans-serif',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <button
                      onClick={() => setStep(3)}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        backgroundColor: '#262626',
                        color: '#d1d5db',
                        fontSize: '14px',
                        fontWeight: '500',
                        fontFamily: 'Inter, sans-serif',
                        border: '1px solid #404040',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#404040';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#262626';
                      }}
                    >
                      <ChevronLeft style={{ width: '16px', height: '16px' }} />
                      Back
                    </button>
                    <button
                      onClick={handleImport}
                      disabled={isImporting || fetchedItems.length === 0}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: '600',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: isImporting || fetchedItems.length === 0 ? 'not-allowed' : 'pointer',
                        opacity: isImporting || fetchedItems.length === 0 ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                    >
                      {isImporting ? (
                        <>
                          <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} />
                          Generating...
                        </>
                      ) : (
                        <>
                          Generate Archive Entries
                          <ChevronRight style={{ width: '16px', height: '16px' }} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Complete */}
              {step === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
                  <Check style={{ width: '64px', height: '64px', color: '#10b981' }} />
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                    Archive Entries Generated!
                  </p>
                  <p style={{ fontSize: '16px', color: '#9ca3af', fontFamily: 'Inter, sans-serif', margin: 0 }}>
                    {fetchedItems.length} entries have been copied to your clipboard.
                  </p>
                  <p style={{ fontSize: '14px', color: '#6b7280', fontFamily: 'Inter, sans-serif', margin: 0, textAlign: 'center' }}>
                    Paste the code into <code style={{ backgroundColor: '#262626', padding: '2px 6px', borderRadius: '4px' }}>src/data/rawShowcaseItems.ts</code> to add these items to your curated archive.
                  </p>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      resetWizard();
                    }}
                    style={{
                      padding: '12px 24px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                      color: '#ffffff',
                      fontSize: '14px',
                      fontWeight: '600',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    Close
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
}
