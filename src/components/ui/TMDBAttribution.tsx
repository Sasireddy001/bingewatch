'use client';

import { motion } from 'framer-motion';

export default function TMDBAttribution() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#525252', fontSize: '12px', fontFamily: 'Inter, sans-serif', justifyContent: 'center', padding: '16px' }}>
      <span>This product uses the</span>
      <a
        href="https://www.themoviedb.org/"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#a855f7', textDecoration: 'none', transition: 'text-decoration 0.2s' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.textDecoration = 'underline';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.textDecoration = 'none';
        }}
      >
        TMDB API
      </a>
      <span>but is not endorsed or certified by TMDB.</span>
    </div>
  );
}
