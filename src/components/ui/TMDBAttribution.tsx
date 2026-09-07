'use client';

import { motion } from 'framer-motion';

export default function TMDBAttribution() {
  return (
    <div className="flex items-center gap-2 text-[var(--text-tertiary)] text-xs">
      <span>This product uses the</span>
      <a
        href="https://www.themoviedb.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--color-primary-500)] hover:underline"
      >
        TMDB API
      </a>
      <span>but is not endorsed or certified by TMDB.</span>
    </div>
  );
}
