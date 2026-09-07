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
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

// Generate a unique visitor ID
function generateVisitorId(): string {
  return `visitor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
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

  useEffect(() => {
    // Load analytics from localStorage
    const stored = localStorage.getItem('analytics');
    if (stored) {
      const data = JSON.parse(stored);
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
    }

    // Check if this is a unique visitor
    const visitorId = localStorage.getItem('visitorId');
    if (!visitorId) {
      const newId = generateVisitorId();
      localStorage.setItem('visitorId', newId);
      setUniqueVisitors((prev) => prev + 1);
    }

    setIsInitialized(true);
  }, []);

  const trackPageView = (page: string) => {
    if (!isInitialized) return;

    setTotalVisits((prev) => prev + 1);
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
    const data = {
      totalVisits: totalVisits + 1,
      uniqueVisitors,
      homepageViews: page === '/' ? homepageViews + 1 : homepageViews,
      collectionViews: page.startsWith('/collections') ? collectionViews + 1 : collectionViews,
      movieViews: page.startsWith('/movies') ? movieViews + 1 : movieViews,
      animeViews: page.startsWith('/anime') ? animeViews + 1 : animeViews,
      seriesViews: page.startsWith('/series') ? seriesViews + 1 : seriesViews,
      gameViews: page.startsWith('/games') ? gameViews + 1 : gameViews,
      pageViews: {
        ...pageViews,
        [page]: (pageViews[page] || 0) + 1,
      },
      contentViews,
    };
    localStorage.setItem('analytics', JSON.stringify(data));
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
