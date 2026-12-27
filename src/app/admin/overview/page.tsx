'use client';

import { useState, useEffect } from 'react';

export default function AdminOverviewContent() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div style={{ padding: '24px', color: '#9ca3af' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '24px' }}>
      <h1 style={{ color: '#ffffff', fontSize: '32px', marginBottom: '16px' }}>Admin Overview</h1>
      <p style={{ color: '#9ca3af' }}>Page is loading correctly!</p>
    </div>
  );
}
