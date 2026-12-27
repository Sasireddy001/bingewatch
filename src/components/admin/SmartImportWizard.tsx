'use client';

import { useState } from 'react';
import { Search, Loader2, X, Check, Film, Tv, Gamepad2, Sparkles, Music } from 'lucide-react';
import { useMediaStoreV2 } from '@/store/mediaStoreV2';
import { MediaType, MediaStatus } from '@/types/media';
import { searchTMDB, getTMDBMovie, getTMDBTV, getTMDBPosterUrl, getTMDBBackdropUrl } from '@/lib/tmdb';
import { searchJikan, getJikanAnime, getJikanPosterUrl, parseJikanDuration } from '@/lib/jikan';
import { searchRAWG, getRAWGGame, getRAWGPosterUrl, getRAWGDevelopers, getRAWGPublishers, getRAWGPlatforms } from '@/lib/rawg';
import { generateAutoTags } from '@/lib/tagGenerator';
import { suggestCategory } from '@/lib/categoryEngine';
import { autoAssignCollections } from '@/lib/collectionEngine';
import { detectMasterpiece } from '@/lib/masterpieceDetector';

interface SearchResult {
  id: number;
  title: string;
  poster: string;
  year: string;
  type: MediaType;
  source: 'tmdb' | 'jikan' | 'rawg';
  data: any;
  language?: string;
}

export function SmartImportWizard() {
  const { addItem, collections } = useMediaStoreV2();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'search' | 'results' | 'review'>('search');
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<MediaType>('movie');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedResult, setSelectedResult] = useState<SearchResult | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'movie' as MediaType,
    category: '',
    genres: [] as string[],
    poster: '',
    banner: '',
    releaseYear: new Date().getFullYear(),
    status: 'watching' as MediaStatus,
    personalRating: 0,
    personalReview: '',
    isFavorite: false,
    runtime: 0,
    platform: '',
    language: '',
    tags: [] as string[],
    collections: [] as string[],
    providerMetadata: {} as any,
  });

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
    music: ['Rock', 'Pop', 'Hip-Hop', 'Electronic', 'Classical', 'Jazz', 'R&B', 'Country', 'Indie', 'Metal'],
  };

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setResults([]);
    setSearchError(null);

    try {
      if (selectedType === 'movie') {
        const tmdbResults = await searchTMDB(query, 'movie');
        if (tmdbResults.length === 0 && !process.env.NEXT_PUBLIC_TMDB_API_KEY) {
          setSearchError('TMDB API key not configured. Please add NEXT_PUBLIC_TMDB_API_KEY to your environment variables.');
        }
        const searchResults: SearchResult[] = tmdbResults.slice(0, 5).map((item: any) => ({
          id: item.id,
          title: item.title,
          poster: getTMDBPosterUrl(item.poster_path),
          year: item.release_date?.split('-')[0] || '',
          type: 'movie' as MediaType,
          source: 'tmdb' as const,
          data: item,
          language: item.original_language || '',
        }));
        setResults(searchResults);
      } else if (selectedType === 'series') {
        const tmdbResults = await searchTMDB(query, 'tv');
        if (tmdbResults.length === 0 && !process.env.NEXT_PUBLIC_TMDB_API_KEY) {
          setSearchError('TMDB API key not configured. Please add NEXT_PUBLIC_TMDB_API_KEY to your environment variables.');
        }
        const searchResults: SearchResult[] = tmdbResults.slice(0, 5).map((item: any) => ({
          id: item.id,
          title: item.name,
          poster: getTMDBPosterUrl(item.poster_path),
          year: item.first_air_date?.split('-')[0] || '',
          type: 'series' as MediaType,
          source: 'tmdb' as const,
          data: item,
          language: item.original_language || '',
        }));
        setResults(searchResults);
      } else if (selectedType === 'anime') {
        const jikanResults = await searchJikan(query);
        if (jikanResults.length === 0) {
          setSearchError('No results found. Try a different search term.');
        }
        const searchResults: SearchResult[] = jikanResults.slice(0, 5).map((item: any) => ({
          id: item.mal_id,
          title: item.title,
          poster: getJikanPosterUrl(item),
          year: item.year?.toString() || '',
          type: 'anime' as MediaType,
          source: 'jikan' as const,
          data: item,
          language: item.origin || '',
        }));
        setResults(searchResults);
      } else if (selectedType === 'game') {
        const rawgResults = await searchRAWG(query);
        if (rawgResults.length === 0) {
          setSearchError('No results found. Try a different search term.');
        }
        const searchResults: SearchResult[] = rawgResults.slice(0, 5).map((item: any) => ({
          id: item.id,
          title: item.name,
          poster: getRAWGPosterUrl(item),
          year: item.released?.split('-')[0] || '',
          type: 'game' as MediaType,
          source: 'rawg' as const,
          data: item,
        }));
        setResults(searchResults);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleTypeChange = (type: MediaType) => {
    setSelectedType(type);
    setSearchError(null);
    setResults([]);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setSearchError(null);
  };

  const handleSelectResult = async (result: SearchResult) => {
    setSelectedResult(result);
    setIsSearching(true);

    try {
      let fetchedData: any = null;

      if (result.source === 'tmdb' && result.type === 'movie') {
        fetchedData = await getTMDBMovie(result.id);
      } else if (result.source === 'tmdb' && result.type === 'series') {
        fetchedData = await getTMDBTV(result.id);
      } else if (result.source === 'jikan') {
        fetchedData = await getJikanAnime(result.id);
      } else if (result.source === 'rawg') {
        fetchedData = await getRAWGGame(result.id);
      }

      if (fetchedData) {
        const populatedData = populateFormData(fetchedData, result.type, result.source);
        // Use language from search result if available
        if (result.language) {
          populatedData.language = result.language;
        }
        setFormData(populatedData);
        setStep('review');
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const populateFormData = (data: any, type: MediaType, source: string) => {
    let baseData: any = {};

    if (source === 'tmdb' && type === 'movie') {
      baseData = {
        title: data.title,
        description: data.overview || '',
        type: 'movie' as MediaType,
        genres: data.genres?.map((g: any) => g.name) || [],
        poster: getTMDBPosterUrl(data.poster_path),
        banner: getTMDBBackdropUrl(data.backdrop_path),
        releaseYear: data.release_date?.split('-')[0] ? parseInt(data.release_date.split('-')[0]) : new Date().getFullYear(),
        runtime: data.runtime || 0,
        platform: '',
        language: data.original_language || '',
        providerMetadata: {
          tmdb_id: data.id,
          popularity: data.popularity,
          vote_average: data.vote_average,
          vote_count: data.vote_count,
        },
      };
    } else if (source === 'tmdb' && type === 'series') {
      baseData = {
        title: data.name,
        description: data.overview || '',
        type: 'series' as MediaType,
        genres: data.genres?.map((g: any) => g.name) || [],
        poster: getTMDBPosterUrl(data.poster_path),
        banner: getTMDBBackdropUrl(data.backdrop_path),
        releaseYear: data.first_air_date?.split('-')[0] ? parseInt(data.first_air_date.split('-')[0]) : new Date().getFullYear(),
        runtime: data.episode_run_time?.[0] || 0,
        platform: '',
        language: data.original_language || '',
        providerMetadata: {
          tmdb_id: data.id,
          number_of_seasons: data.number_of_seasons,
          number_of_episodes: data.number_of_episodes,
          networks: data.networks?.map((n: any) => n.name) || [],
          episode_run_time: data.episode_run_time,
        },
      };
    } else if (source === 'jikan') {
      baseData = {
        title: data.title,
        description: data.synopsis || '',
        type: 'anime' as MediaType,
        genres: data.genres?.map((g: any) => g.name) || [],
        poster: getJikanPosterUrl(data),
        banner: '',
        releaseYear: data.year || new Date().getFullYear(),
        runtime: parseJikanDuration(data.duration),
        platform: data.studios?.map((s: any) => s.name).join(', ') || '',
        language: data.origin || '',
        providerMetadata: {
          mal_id: data.mal_id,
          score: data.score,
          episodes: data.episodes,
          status: data.status,
        },
      };
    } else if (source === 'rawg') {
      baseData = {
        title: data.name,
        description: data.description_raw || '',
        type: 'game' as MediaType,
        genres: data.genres?.map((g: any) => g.name) || [],
        poster: getRAWGPosterUrl(data),
        banner: '',
        releaseYear: data.released?.split('-')[0] ? parseInt(data.released.split('-')[0]) : new Date().getFullYear(),
        runtime: 0,
        platform: getRAWGPlatforms(data),
        language: '',
        providerMetadata: {
          rawg_id: data.id,
          metacritic: data.metacritic,
          playtime: data.playtime,
          rating: data.rating,
          rating_top: data.rating_top,
        },
      };
    }

    // Intelligence Layer: Auto-generate tags
    const autoTags = generateAutoTags(baseData.title, baseData.description, baseData.genres, 0);

    // Intelligence Layer: Auto-categorize
    const category = suggestCategory(baseData.title, baseData.description, type);

    // Intelligence Layer: Auto-assign collections
    const autoCollections = autoAssignCollections(
      baseData.title,
      type,
      baseData.genres,
      autoTags,
      0,
      baseData.releaseYear
    );

    return {
      ...baseData,
      category,
      tags: autoTags,
      collections: autoCollections,
      status: type === 'game' ? 'playing' : 'watching' as MediaStatus,
      personalRating: 0,
      personalReview: '',
      isFavorite: false,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      addItem({
        ...formData,
        watchHistory: [],
      });
      setIsOpen(false);
      setStep('search');
      setQuery('');
      setResults([]);
      setSearchError(null);
      setSelectedResult(null);
      setFormData({
        title: '',
        description: '',
        type: 'movie',
        category: '',
        genres: [],
        poster: '',
        banner: '',
        releaseYear: new Date().getFullYear(),
        status: 'watching',
        personalRating: 0,
        personalReview: '',
        isFavorite: false,
        runtime: 0,
        platform: '',
        language: '',
        tags: [],
        collections: [],
        providerMetadata: {},
      });
      alert('Successfully added to archive!');
    } catch (error) {
      if (error instanceof Error) {
        setSearchError(error.message);
      } else {
        setSearchError('Failed to add item. Please try again.');
      }
    }
  };

  const getTypeIcon = (type: MediaType) => {
    switch (type) {
      case 'movie':
        return <Film className="w-5 h-5" />;
      case 'anime':
        return <Tv className="w-5 h-5" />;
      case 'series':
        return <Tv className="w-5 h-5" />;
      case 'game':
        return <Gamepad2 className="w-5 h-5" />;
      case 'music':
        return <Music className="w-5 h-5" />;
    }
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
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#262626';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#171717';
        }}
      >
        <Sparkles style={{ width: '16px', height: '16px' }} />
        Smart Import
      </button>

      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', backgroundColor: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '48rem', width: '100%', margin: '16px 0', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexShrink: 0 }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                <Sparkles style={{ width: '24px', height: '24px', color: '#a855f7', flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Smart Import Wizard</span>
              </h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setStep('search');
                  setQuery('');
                  setResults([]);
                  setSearchError(null);
                  setSelectedResult(null);
                }}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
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

            <div style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>

            {step === 'search' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                    {(['movie', 'anime', 'series', 'game', 'music'] as MediaType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => handleTypeChange(type)}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          fontWeight: '500',
                          fontFamily: 'Inter, sans-serif',
                          textTransform: 'capitalize',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          border: '1px solid',
                          borderColor: selectedType === type ? '#a855f7' : '#404040',
                          cursor: 'pointer',
                          backgroundColor: selectedType === type ? '#a855f7' : '#262626',
                          color: selectedType === type ? '#ffffff' : '#d1d5db',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (selectedType !== type) e.currentTarget.style.backgroundColor = '#404040';
                        }}
                        onMouseLeave={(e) => {
                          if (selectedType !== type) e.currentTarget.style.backgroundColor = '#262626';
                        }}
                      >
                        {getTypeIcon(type)}
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Search Title</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => handleQueryChange(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      placeholder={`e.g., ${selectedType === 'movie' ? 'Interstellar' : selectedType === 'anime' ? 'Attack on Titan' : selectedType === 'series' ? 'Breaking Bad' : selectedType === 'game' ? 'Elden Ring' : 'Bohemian Rhapsody'}`}
                      style={{ flex: 1, padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                    <button
                      onClick={handleSearch}
                      disabled={isSearching || !query.trim()}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)',
                        color: '#ffffff',
                        fontWeight: '600',
                        fontSize: '14px',
                        fontFamily: 'Inter, sans-serif',
                        border: 'none',
                        cursor: isSearching || !query.trim() ? 'not-allowed' : 'pointer',
                        opacity: isSearching || !query.trim() ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'opacity 0.2s'
                      }}
                    >
                      {isSearching ? <Loader2 style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} /> : <Search style={{ width: '16px', height: '16px' }} />}
                      Search
                    </button>
                  </div>
                </div>

                {results.length > 0 && (
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fafafa', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>Top Matches</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {results.map((result) => (
                        <button
                          key={result.id}
                          onClick={() => handleSelectResult(result)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '16px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(38, 38, 38, 0.5)',
                            border: '1px solid #404040',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            textAlign: 'left'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(64, 64, 64, 0.5)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(38, 38, 38, 0.5)';
                          }}
                        >
                          {result.poster ? (
                            <img
                              src={result.poster}
                              alt={result.title}
                              style={{ width: '64px', height: '96px', objectFit: 'cover', borderRadius: '8px' }}
                            />
                          ) : (
                            <div style={{ width: '64px', height: '96px', backgroundColor: '#374151', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              {getTypeIcon(result.type)}
                            </div>
                          )}
                          <div style={{ flex: 1 }}>
                            <p style={{ color: '#fafafa', fontWeight: '500', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>{result.title}</p>
                            <p style={{ color: '#9ca3af', fontSize: '12px', fontFamily: 'Inter, sans-serif' }}>{result.year}</p>
                          </div>
                          <Check style={{ width: '20px', height: '20px', color: '#9ca3af' }} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {searchError && (
                  <div style={{
                    padding: '16px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#ef4444',
                    fontSize: '14px',
                    fontFamily: 'Inter, sans-serif'
                  }}>
                    {searchError}
                  </div>
                )}
              </div>
            )}

            {step === 'review' && (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <Check style={{ width: '20px', height: '20px', color: '#4ade80' }} />
                  <p style={{ color: '#d1d5db', fontSize: '14px', fontFamily: 'Inter, sans-serif' }}>Data fetched successfully. Review and edit before saving.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="movie">Movie</option>
                      <option value="anime">Anime</option>
                      <option value="series">Series</option>
                      <option value="game">Game</option>
                      <option value="music">Music</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="">Select category...</option>
                      {categories[formData.type].map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Release Year</label>
                    <input
                      type="number"
                      value={formData.releaseYear}
                      onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="watching">Watching</option>
                      <option value="playing">Playing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                      <option value="dropped">Dropped</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Language</label>
                    <input
                      type="text"
                      value={formData.language || ''}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      placeholder="e.g., English, Japanese, Hindi"
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Poster URL</label>
                    <input
                      type="url"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Banner URL</label>
                    <input
                      type="url"
                      value={formData.banner}
                      onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none', resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Genres</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {categories[formData.type].map((genre) => (
                        <button
                          key={genre}
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              genres: formData.genres.includes(genre)
                                ? formData.genres.filter((g) => g !== genre)
                                : [...formData.genres, genre],
                            });
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '9999px',
                            fontSize: '12px',
                            fontWeight: '500',
                            fontFamily: 'Inter, sans-serif',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: formData.genres.includes(genre) ? '#a855f7' : '#262626',
                            color: formData.genres.includes(genre) ? '#ffffff' : '#d1d5db',
                            transition: 'all 0.2s'
                          }}
                        >
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(formData.type === 'movie' || formData.type === 'series') && (
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Runtime (minutes)</label>
                      <input
                        type="number"
                        value={formData.runtime}
                        onChange={(e) => setFormData({ ...formData, runtime: parseInt(e.target.value) || 0 })}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      />
                    </div>
                  )}

                  {formData.type === 'game' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Platform</label>
                      <input
                        type="text"
                        value={formData.platform}
                        onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                        style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      />
                    </div>
                  )}

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.tags.join(', ')}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                      style={{ width: '100%', padding: '12px', borderRadius: '8px', backgroundColor: '#262626', border: '1px solid #404040', color: '#fafafa', fontSize: '14px', fontFamily: 'Inter, sans-serif', outline: 'none' }}
                      placeholder="e.g., must-watch, classic"
                    />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Collections</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {collections.map((collection) => (
                        <button
                          key={collection.id}
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              collections: formData.collections.includes(collection.id)
                                ? formData.collections.filter((c) => c !== collection.id)
                                : [...formData.collections, collection.id],
                            });
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '9999px',
                            fontSize: '12px',
                            fontWeight: '500',
                            fontFamily: 'Inter, sans-serif',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: formData.collections.includes(collection.id) ? collection.color : '#262626',
                            color: formData.collections.includes(collection.id) ? '#ffffff' : '#d1d5db',
                            transition: 'all 0.2s'
                          }}
                        >
                          {collection.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setStep('search')}
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      borderRadius: '8px',
                      backgroundColor: '#374151',
                      color: '#fafafa',
                      fontWeight: '600',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#4b5563';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#374151';
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '12px 24px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #e50914 0%, #b81d24 100%)',
                      color: '#ffffff',
                      fontWeight: '600',
                      fontSize: '14px',
                      fontFamily: 'Inter, sans-serif',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = '0.9';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = '1';
                    }}
                  >
                    Save to Archive
                  </button>
                </div>
              </form>
            )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
