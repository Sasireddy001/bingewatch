'use client';

import Link from 'next/link';
import { Heart, Code, Globe } from 'lucide-react';
import TMDBAttribution from '@/components/ui/TMDBAttribution';

export function Footer() {
  return (
    <footer className="relative py-12 px-4 border-t border-white/10">
      <div className="w-full max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <p className="text-gradient font-bold text-2xl mb-2">The Archive of Sasidhar</p>
            <p className="text-gray-500 text-sm">Personal entertainment archive</p>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="https://github.com/Sasireddy001/bingewatch"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors"
            >
              <Code className="w-5 h-5" />
            </a>
            <a
              href="https://bingewatch-seven.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors"
            >
              <Globe className="w-5 h-5" />
            </a>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              Made with <Heart className="w-4 h-4 text-red-500 fill-current" /> by Sasidhar
            </div>
            <TMDBAttribution />
          </div>
        </div>
      </div>
    </footer>
  );
}
