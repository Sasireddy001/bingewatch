'use client';

import { usePathname } from 'next/navigation';
import { useAnalytics } from '@/contexts/AnalyticsContext';
import { useEffect } from 'react';

export default function PageViewTracker() {
  const pathname = usePathname();
  const { trackPageView } = useAnalytics();

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname, trackPageView]);

  return null;
}
