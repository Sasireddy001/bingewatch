-- ============================================
-- SasiHub Admin V2 Supabase Migration Script
-- Run this in your Supabase SQL Editor AFTER the initial migration
-- ============================================

-- Create media_item_overrides table
-- This stores modifications to static catalog items
CREATE TABLE IF NOT EXISTS media_item_overrides (
  id TEXT PRIMARY KEY, -- Matches the static item ID
  overrides JSONB NOT NULL, -- Partial MediaItem object with only changed fields
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (id)
);

-- Create deleted_items table
-- This stores soft-deleted items for recovery
CREATE TABLE IF NOT EXISTS deleted_items (
  id TEXT PRIMARY KEY,
  original_data JSONB, -- Full item data before deletion
  deleted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_by TEXT, -- Admin email who deleted it
  deletion_reason TEXT
);

-- Create activity_log table
-- This tracks all administrative changes
CREATE TABLE IF NOT EXISTS activity_log (
  id SERIAL PRIMARY KEY,
  action TEXT NOT NULL, -- 'item_added', 'item_edited', 'item_deleted', 'rating_changed', etc.
  item_id TEXT, -- ID of the affected item (if applicable)
  item_type TEXT, -- Type of the affected item
  changed_fields TEXT[], -- List of fields that were changed
  previous_values JSONB, -- Previous values before change
  new_values JSONB, -- New values after change
  performed_by TEXT, -- Admin email
  performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB -- Additional context
);

-- Create admin_sessions table
-- This stores session tokens for authentication
CREATE TABLE IF NOT EXISTS admin_sessions (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Enable Row Level Security
ALTER TABLE media_item_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE deleted_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies to allow all access (you can tighten this later with authentication)
CREATE POLICY "Allow all access to media_item_overrides" 
ON media_item_overrides FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to deleted_items" 
ON deleted_items FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to activity_log" 
ON activity_log FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all access to admin_sessions" 
ON admin_sessions FOR ALL USING (true) WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_media_item_overrides_id ON media_item_overrides(id);
CREATE INDEX IF NOT EXISTS idx_media_item_overrides_updated_at ON media_item_overrides(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_deleted_items_id ON deleted_items(id);
CREATE INDEX IF NOT EXISTS idx_deleted_items_deleted_at ON deleted_items(deleted_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_item_id ON activity_log(item_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_action ON activity_log(action);
CREATE INDEX IF NOT EXISTS idx_activity_log_performed_at ON activity_log(performed_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_performed_by ON activity_log(performed_by);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_email ON admin_sessions(email);

-- Create function to clean up expired sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM admin_sessions
  WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Additional columns for existing tables
-- ============================================

-- Add itemIds array to collections table for better relationship tracking
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS item_ids TEXT[] DEFAULT '{}';

-- Add slug field to collections for URL-friendly IDs
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS slug TEXT;

-- Add updated_at to collections if it doesn't exist
ALTER TABLE collections 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- ============================================
-- Triggers for automatic timestamp updates
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for media_items
DROP TRIGGER IF EXISTS update_media_items_updated_at ON media_items;
CREATE TRIGGER update_media_items_updated_at
  BEFORE UPDATE ON media_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for collections
DROP TRIGGER IF EXISTS update_collections_updated_at ON collections;
CREATE TRIGGER update_collections_updated_at
  BEFORE UPDATE ON collections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Useful Views
-- ============================================

-- View for recent activity
CREATE OR REPLACE VIEW recent_activity AS
SELECT 
  action,
  item_id,
  item_type,
  changed_fields,
  performed_by,
  performed_at
FROM activity_log
ORDER BY performed_at DESC
LIMIT 100;

-- View for recently deleted items
CREATE OR REPLACE VIEW recently_deleted AS
SELECT 
  id,
  deleted_at,
  deleted_by,
  deletion_reason
FROM deleted_items
ORDER BY deleted_at DESC
LIMIT 50;

-- ============================================
-- After running this script:
-- 1. The catalog resolver will be able to load overrides
-- 2. Soft delete and recovery will work
-- 3. Activity logging will track all changes
-- 4. Session management will be more robust
-- 5. Collections will have better item tracking
-- ============================================
