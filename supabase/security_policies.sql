-- Security Policies for SasiHub Catalog
-- These policies restrict direct client-side writes to media_items
-- All catalog mutations should go through server-side API routes

-- Create admin_sessions table for session management
CREATE TABLE IF NOT EXISTS admin_sessions (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Enable RLS on admin_sessions
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;

-- RESTRICTIVE POLICY: Deny all direct client access to admin_sessions
-- Server-side code using service role key can bypass RLS
CREATE POLICY "Deny all client access to admin_sessions" ON admin_sessions
  FOR ALL USING (false) WITH CHECK (false);

-- Revoke open policy and implement restricted policies for media_items
DROP POLICY IF EXISTS "Allow all access to media_items" ON media_items;

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to media_items" ON media_items
  FOR SELECT USING (true);

-- Restrict INSERT to server-side only (no direct client writes)
CREATE POLICY "Restrict INSERT to server-side" ON media_items
  FOR INSERT WITH CHECK (false);

-- Restrict UPDATE to server-side only
CREATE POLICY "Restrict UPDATE to server-side" ON media_items
  FOR UPDATE USING (false);

-- Restrict DELETE to server-side only
CREATE POLICY "Restrict DELETE to server-side" ON media_items
  FOR DELETE USING (false);

-- Note: Server-side APIs use SUPABASE_SERVICE_ROLE_KEY to bypass RLS
-- This allows:
-- - Session management (admin_sessions table)
-- - Catalog mutations (media_items table)
-- - While preventing direct browser access
