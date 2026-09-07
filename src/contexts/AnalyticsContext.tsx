'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AnalyticsContextType {
  totalVisits: number;
  uniqueVisitors: number;
  homepageViews: number;
  collectionViews: number;
  movieViews: number;
  animeViews: number;
  seriesViews: number;
  gameViews: number;
  trackPageView: (page: string) => void;
  getTopPages: () => { page: string; views: number }[];
  getTopContent: () => { title: string; views: number }[];
  resetAnalytics: () => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

// Generate a unique visitor ID
function generateVisitorId(): string {
  return `visitor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Generate a session ID
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [totalVisits, setTotalVisits] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [homepageViews, setHomepageViews] = useState(0);
  const [collectionViews, setCollectionViews] = useState(0);
  const [movieViews, setMovieViews] = useState(0);
  const [animeViews, setAnimeViews] = useState(0);
  const [seriesViews, setSeriesViews] = useState(0);
  const [gameViews, setGameViews] = useState(0);
  const [pageViews, setPageViews] = useState<Record<string, number>>({});
  const [contentViews, setContentViews] = useState<Record<string, number>>({});
  const [isInitialized, setIsInitialized] = useState(false);

  const resetAnalytics = () => {
    localStorage.removeItem('analytics');
    localStorage.removeItem('visitorId');
    localStorage.removeItem('sessionId');
    setTotalVisits(0);
    setUniqueVisitors(0);
    setHomepageViews(0);
    setCollectionViews(0);
    setMovieViews(0);
    setAnimeViews(0);
    setSeriesViews(0);
    setGameViews(0);
    setPageViews({});
    setContentViews({});
  };

  useEffect(() => {
    // Load analytics from localStorage
    const stored = localStorage.getItem('analytics');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        
        // Validate data - if invalid state, reset
        if (data.totalVisits > 0 && data.uniqueVisitors === 0) {
          console.warn('Invalid analytics state detected, resetting');
          resetAnalytics();
          return;
        }
        
        setTotalVisits(data.totalVisits || 0);
        setUniqueVisitors(data.uniqueVisitors || 0);
        setHomepageViews(data.homepageViews || 0);
        setCollectionViews(data.collectionViews || 0);
        setMovieViews(data.movieViews || 0);
        setAnimeViews(data.animeViews || 0);
        setSeriesViews(data.seriesViews || 0);
        setGameViews(data.gameViews || 0);
        setPageViews(data.pageViews || {});
        setContentViews(data.contentViews || {});
      } catch (e) {
        console.error('Failed to parse analytics data:', e);
        resetAnalytics();
      }
    }

    // Check if this is a unique visitor
    const visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
      const newId = generateVisitorId();
      localStorage.setItem('visitorId', newId);
      setUniqueVisitors((prev) => prev + 1);
      // Save immediately
      const currentData = localStorage.getItem('analytics');
      const data = currentData ? JSON.parse(currentData) : {};
      data.uniqueVisitors = (data.uniqueVisitors || 0) + 1;
      localStorage.setItem('analytics', JSON.stringify(data));
    }

    // Generate session ID
    const sessionId = localStorage.getItem('sessionId');
    if (!sessionId) {
      const newSessionId = generateSessionId();
      localStorage.setItem('sessionId', newSessionId);
    }

    setIsInitialized(true);
  }, []);

  const trackPageView = (page: string) => {
    if (!isInitialized) return;

    setTotalVisits((prev) => {
      const newTotal = prev + 1;
      
      setPageViews((prev) => ({
        ...prev,
        [page]: (prev[page] || 0) + 1,
      }));

      // Update category-specific counts
      if (page === '/') {
        setHomepageViews((prev) => prev + 1);
      } else if (page.startsWith('/collections')) {
        setCollectionViews((prev) => prev + 1);
      } else if (page.startsWith('/movies')) {
        setMovieViews((prev) => prev + 1);
      } else if (page.startsWith('/anime')) {
        setAnimeViews((prev) => prev + 1);
      } else if (page.startsWith('/series')) {
        setSeriesViews((prev) => prev + 1);
      } else if (page.startsWith('/games')) {
        setGameViews((prev) => prev + 1);
      }

      // Save to localStorage
      const stored = localStorage.getItem('analytics');
      const data = stored ? JSON.parse(stored) : {};
      data.totalVisits = newTotal;
      data.uniqueVisitors = uniqueVisitors;
      data.homepageViews = page === '/' ? (data.homepageViews || 0) + 1 : (data.homepageViews || 0);
      data.collectionViews = page.startsWith('/collections') ? (data.collectionViews || 0) + 1 : (data.collectionViews || 0);
      data.movieViews = page.startsWith('/movies') ? (data.movieViews || 0) + 1 : (data.movieViews || 0);
      data.animeViews = page.startsWith('/anime') ? (data.animeViews || 0) + 1 : (data.animeViews || 0);
      data.seriesViews = page.startsWith('/series') ? (data.seriesViews || 0) + 1 : (data.seriesViews || 0);
      data.gameViews = page.startsWith('/games') ? (data.gameViews || 0) + 1 : (data.gameViews || 0);
      data.pageViews = {
        ...(data.pageViews || {}),
        [page]: ((data.pageViews || {})[page] || 0) + 1,
      };
      data.contentViews = data.contentViews || {};
      localStorage.setItem('analytics', JSON.stringify(data));

      return newTotal;
    });
  };

  const getTopPages = () => {
    return Object.entries(pageViews)
      .map(([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
  };

  const getTopContent = () => {
    return Object.entries(contentViews)
      .map(([title, views]) => ({ title, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);
  };

  return (
    <AnalyticsContext.Provider
      value={{
        totalVisits,
        uniqueVisitors,
        homepageViews,
        collectionViews,
        movieViews,
        animeViews,
        seriesViews,
        gameViews,
        trackPageView,
        getTopPages,
        getTopContent,
        resetAnalytics,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (context === undefined) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
}
