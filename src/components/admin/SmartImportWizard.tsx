'use client';

import { useState } from 'react';
import { Search, Loader2, X, Check, Film, Tv, Gamepad2, Sparkles } from 'lucide-react';
import { useMediaStore } from '@/store/mediaStore';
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
}

export function SmartImportWizard() {
  const { addItem, collections } = useMediaStore();
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'search' | 'results' | 'review'>('search');
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<MediaType>('movie');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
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
    tags: [] as string[],
    collections: [] as string[],
  });

  const categories: Record<MediaType, string[]> = {
    movie: ['Action', 'Thriller', 'Crime', 'Drama', 'Mystery', 'Sci-Fi', 'Horror', 'Fantasy', 'Animation', 'Comedy'],
    anime: ['Shonen', 'Seinen', 'Isekai', 'Romance', 'Slice of Life', 'Sports', 'Psychological', 'Adventure', 'Fantasy'],
    series: ['Crime', 'Thriller', 'Drama', 'Sci-Fi', 'Fantasy', 'Comedy', 'Documentary'],
    game: ['RPG', 'Action', 'Adventure', 'Open World', 'FPS', 'Strategy', 'Racing', 'Survival', 'Horror', 'Indie'],
  };

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsSearching(true);
    setResults([]);

    try {
      if (selectedType === 'movie') {
        const tmdbResults = await searchTMDB(query, 'movie');
        const searchResults: SearchResult[] = tmdbResults.slice(0, 5).map((item: any) => ({
          id: item.id,
          title: item.title,
          poster: getTMDBPosterUrl(item.poster_path),
          year: item.release_date?.split('-')[0] || '',
          type: 'movie' as MediaType,
          source: 'tmdb' as const,
          data: item,
        }));
        setResults(searchResults);
      } else if (selectedType === 'series') {
        const tmdbResults = await searchTMDB(query, 'tv');
        const searchResults: SearchResult[] = tmdbResults.slice(0, 5).map((item: any) => ({
          id: item.id,
          title: item.name,
          poster: getTMDBPosterUrl(item.poster_path),
          year: item.first_air_date?.split('-')[0] || '',
          type: 'series' as MediaType,
          source: 'tmdb' as const,
          data: item,
        }));
        setResults(searchResults);
      } else if (selectedType === 'anime') {
        const jikanResults = await searchJikan(query);
        const searchResults: SearchResult[] = jikanResults.slice(0, 5).map((item: any) => ({
          id: item.mal_id,
          title: item.title,
          poster: getJikanPosterUrl(item),
          year: item.year?.toString() || '',
          type: 'anime' as MediaType,
          source: 'jikan' as const,
          data: item,
        }));
        setResults(searchResults);
      } else if (selectedType === 'game') {
        const rawgResults = await searchRAWG(query);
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
    } finally {
      setIsSearching(false);
    }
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
    addItem({
      ...formData,
      watchHistory: [],
    });
    setIsOpen(false);
    setStep('search');
    setQuery('');
    setResults([]);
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
      tags: [],
      collections: [],
    });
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
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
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
          height: '44px'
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
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '16px', padding: '24px', maxWidth: '48rem', width: '100%', margin: '32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#fafafa', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles style={{ width: '24px', height: '24px', color: '#a855f7' }} />
                Smart Import Wizard
              </h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setStep('search');
                  setQuery('');
                  setResults([]);
                  setSelectedResult(null);
                }}
                style={{ color: '#9ca3af', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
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

            {step === 'search' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#d1d5db', marginBottom: '8px', fontFamily: 'Inter, sans-serif' }}>Type</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                    {(['movie', 'anime', 'series', 'game'] as MediaType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setSelectedType(type)}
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
                          border: 'none',
                          cursor: 'pointer',
                          backgroundColor: selectedType === type ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' : '#262626',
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
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      placeholder={`e.g., ${selectedType === 'movie' ? 'Interstellar' : selectedType === 'anime' ? 'Attack on Titan' : selectedType === 'series' ? 'Breaking Bad' : 'Elden Ring'}`}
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
              </div>
            )}

            {step === 'review' && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <Check className="w-5 h-5 text-green-400" />
                  <p className="text-gray-300">Data fetched successfully. Review and edit before saving.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as MediaType })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="movie">Movie</option>
                      <option value="anime">Anime</option>
                      <option value="series">Series</option>
                      <option value="game">Game</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                    <label className="block text-sm font-medium text-gray-300 mb-2">Release Year</label>
                    <input
                      type="number"
                      value={formData.releaseYear}
                      onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as MediaStatus })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="watching">Watching</option>
                      <option value="playing">Playing</option>
                      <option value="completed">Completed</option>
                      <option value="planned">Planned</option>
                      <option value="dropped">Dropped</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Poster URL</label>
                    <input
                      type="url"
                      value={formData.poster}
                      onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Banner URL</label>
                    <input
                      type="url"
                      value={formData.banner}
                      onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={4}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Genres</label>
                    <div className="flex flex-wrap gap-2">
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
                          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                            formData.genres.includes(genre)
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                          }`}
                        >
                          {genre}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(formData.type === 'movie' || formData.type === 'series') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Runtime (minutes)</label>
                      <input
                        type="number"
                        value={formData.runtime}
                        onChange={(e) => setFormData({ ...formData, runtime: parseInt(e.target.value) || 0 })}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  {formData.type === 'game' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
                      <input
                        type="text"
                        value={formData.platform}
                        onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                        className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={formData.tags.join(', ')}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., must-watch, classic"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">Collections</label>
                    <div className="flex flex-wrap gap-2">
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
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            formData.collections.includes(collection.id)
                              ? 'bg-purple-500 text-white'
                              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                          }`}
                          style={
                            formData.collections.includes(collection.id)
                              ? { backgroundColor: collection.color }
                              : {}
                          }
                        >
                          {collection.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep('search')}
                    className="flex-1 px-6 py-3 rounded-lg bg-gray-700 text-white font-medium hover:bg-gray-600 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity"
                  >
                    Save to Archive
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
