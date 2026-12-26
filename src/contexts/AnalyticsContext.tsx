'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AnalyticsContextType {
  uniqueVisitors: number;
  mostViewedTitle: string;
  mostViewedCollection: string;
  lastVisitorTimestamp: string;
  trackPageView: (page: string, title?: string) => void;
  resetAnalytics: () => void;
}

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(undefined);

// Generate a unique visitor ID
function generateVisitorId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `visitor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function AnalyticsProvider({ children }: { children: ReactNode }) {
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [mostViewedTitle, setMostViewedTitle] = useState('');
  const [mostViewedCollection, setMostViewedCollection] = useState('');
  const [lastVisitorTimestamp, setLastVisitorTimestamp] = useState('');
  const [pageViews, setPageViews] = useState<Record<string, number>>({});
  const [titleViews, setTitleViews] = useState<Record<string, number>>({});
  const [collectionViews, setCollectionViews] = useState<Record<string, number>>({});
  const [isInitialized, setIsInitialized] = useState(false);

  const resetAnalytics = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('analytics');
      localStorage.removeItem('visitorId');
    }
    setUniqueVisitors(0);
    setMostViewedTitle('');
    setMostViewedCollection('');
    setLastVisitorTimestamp('');
    setPageViews({});
    setTitleViews({});
    setCollectionViews({});
  };

  useEffect(() => {
    if (typeof window === 'undefined') {
      setIsInitialized(true);
      return;
    }

    // Load analytics from localStorage
    const stored = localStorage.getItem('analytics');
    if (stored) {
      try {
        const data = JSON.parse(stored);

        // Auto-repair: If invalid state detected, reset
        if (data.uniqueVisitors === undefined || data.uniqueVisitors < 0) {
          console.warn('Invalid analytics state detected, auto-repairing');
          resetAnalytics();
          return;
        }

        setUniqueVisitors(data.uniqueVisitors || 0);
        setMostViewedTitle(data.mostViewedTitle || '');
        setMostViewedCollection(data.mostViewedCollection || '');
        setLastVisitorTimestamp(data.lastVisitorTimestamp || '');
        setPageViews(data.pageViews || {});
        setTitleViews(data.titleViews || {});
        setCollectionViews(data.collectionViews || {});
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

      // Increment unique visitors count
      const currentData = localStorage.getItem('analytics');
      const data = currentData ? JSON.parse(currentData) : {};
      const newCount = (data.uniqueVisitors || 0) + 1;
      data.uniqueVisitors = newCount;
      localStorage.setItem('analytics', JSON.stringify(data));
      setUniqueVisitors(newCount);
    }

    // Update last visitor timestamp on every load
    const now = new Date().toISOString();
    setLastVisitorTimestamp(now);

    setIsInitialized(true);
  }, []);

  const trackPageView = (page: string, title?: string) => {
    if (!isInitialized) return;

    // Update page views
    setPageViews((prev) => {
      const newPageViews = {
        ...prev,
        [page]: (prev[page] || 0) + 1,
      };

      // Track title views
      let newTitleViews = titleViews;
      let topTitle: [string, number] | undefined;
      if (title) {
        newTitleViews = {
          ...titleViews,
          [title]: (titleViews[title] || 0) + 1,
        };
        
        // Update most viewed title
        topTitle = Object.entries(newTitleViews)
          .sort((a, b) => b[1] - a[1])[0];
        if (topTitle) {
          setMostViewedTitle(topTitle[0]);
        }
      }

      // Track collection views
      let newCollectionViews = collectionViews;
      let topCollection: [string, number] | undefined;
      if (page.startsWith('/collections')) {
        const collectionName = page.split('/').pop() || 'Collections';
        newCollectionViews = {
          ...collectionViews,
          [collectionName]: (collectionViews[collectionName] || 0) + 1,
        };
        
        // Update most viewed collection
        topCollection = Object.entries(newCollectionViews)
          .sort((a, b) => b[1] - a[1])[0];
        if (topCollection) {
          setMostViewedCollection(topCollection[0]);
        }
      }

      // Save to localStorage
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('analytics');
        const data = stored ? JSON.parse(stored) : {};
        data.pageViews = newPageViews;
        data.titleViews = newTitleViews;
        data.collectionViews = newCollectionViews;
        data.mostViewedTitle = topTitle ? Object.entries(newTitleViews).sort((a, b) => b[1] - a[1])[0][0] : mostViewedTitle;
        data.mostViewedCollection = topCollection ? Object.entries(newCollectionViews).sort((a, b) => b[1] - a[1])[0][0] : mostViewedCollection;
        data.lastVisitorTimestamp = lastVisitorTimestamp;
        localStorage.setItem('analytics', JSON.stringify(data));
      }

      return newPageViews;
    });
  };

  return (
    <AnalyticsContext.Provider
      value={{
        uniqueVisitors,
        mostViewedTitle,
        mostViewedCollection,
        lastVisitorTimestamp,
        trackPageView,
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
