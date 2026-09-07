-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Media Items Table
CREATE TABLE IF NOT EXISTS media_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL CHECK (type IN ('movie', 'anime', 'series', 'game')),
  category TEXT,
  genres TEXT[],
  poster TEXT,
  banner TEXT,
  release_year INTEGER,
  status TEXT NOT NULL DEFAULT 'watching' CHECK (status IN ('watching', 'playing', 'completed', 'planned', 'dropped')),
  personal_rating DECIMAL(3,1) CHECK (personal_rating >= 0 AND personal_rating <= 10),
  personal_review TEXT,
  is_favorite BOOLEAN DEFAULT false,
  recommendation TEXT CHECK (recommendation IN ('hidden_gem', 'must_watch', 'must_play', 'masterpiece', 'recommended')),
  runtime INTEGER,
  platform TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_media_items_type ON media_items(type);
CREATE INDEX IF NOT EXISTS idx_media_items_status ON media_items(status);
CREATE INDEX IF NOT EXISTS idx_media_items_is_favorite ON media_items(is_favorite);
CREATE INDEX IF NOT EXISTS idx_media_items_personal_rating ON media_items(personal_rating);
CREATE INDEX IF NOT EXISTS idx_media_items_category ON media_items(category);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_media_items_updated_at
  BEFORE UPDATE ON media_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
