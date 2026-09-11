-- ============================================
-- SasiHub Supabase Migration Script
-- Run this in your Supabase SQL Editor
-- ============================================

-- Drop existing tables if they exist (for clean migration)
DROP TABLE IF EXISTS media_items CASCADE;
DROP TABLE IF EXISTS collections CASCADE;

-- Create media_items table
CREATE TABLE media_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL,
  category TEXT,
  genres TEXT[],
  poster TEXT,
  banner TEXT,
  releaseYear INTEGER,
  status TEXT,
  personalRating NUMERIC,
  personalReview TEXT,
  whyItMattered TEXT,
  isFavorite BOOLEAN DEFAULT false,
  language TEXT,
  runtime INTEGER,
  platform TEXT,
  tags TEXT[],
  collections TEXT[],
  watchHistory JSONB,
  providerMetadata JSONB,
  directorImage TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create collections table
CREATE TABLE collections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all access (you can tighten this later with authentication)
CREATE POLICY "Allow all access to media_items" ON media_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to collections" ON collections FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_media_items_type ON media_items(type);
CREATE INDEX idx_media_items_created_at ON media_items(createdAt DESC);
CREATE INDEX idx_media_items_is_favorite ON media_items(isFavorite);
CREATE INDEX idx_collections_created_at ON collections(createdAt DESC);

-- ============================================
-- After running this script:
-- 1. The app will automatically seed the tables with showcaseItems
-- 2. All operations will use Supabase as the single source of truth
-- 3. Cross-device synchronization will work
-- ============================================
