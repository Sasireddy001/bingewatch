-- Create media_items table
CREATE TABLE IF NOT EXISTS media_items (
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
  personalRating REAL,
  personalReview TEXT,
  whyItMattered TEXT,
  isFavorite BOOLEAN DEFAULT false,
  language TEXT,
  runtime INTEGER,
  tags TEXT[],
  collections TEXT[],
  watchHistory JSONB,
  providerMetadata JSONB,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updatedAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create collections table
CREATE TABLE IF NOT EXISTS collections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_data table for syncing other user preferences
CREATE TABLE IF NOT EXISTS user_data (
  id TEXT PRIMARY KEY DEFAULT 'default',
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_data ENABLE ROW LEVEL SECURITY;

-- Create policies to allow read/write access
CREATE POLICY "Allow all access to media_items" ON media_items
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to collections" ON collections
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to user_data" ON user_data
  FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_media_items_type ON media_items(type);
CREATE INDEX IF NOT EXISTS idx_media_items_isFavorite ON media_items(isFavorite);
CREATE INDEX IF NOT EXISTS idx_media_items_personalRating ON media_items(personalRating);
