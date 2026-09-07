'use client';

import { Film } from 'lucide-react';

export function Footer() {
  return (
    <footer className="glass border-t border-white/10 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Film className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm text-gray-400">
              The Archive of Sasidhar
            </span>
          </div>
          <p className="text-sm text-gray-500">
            Every movie, anime, series, and game I've explored, organized in one place.
          </p>
        </div>
      </div>
    </footer>
  );
}
