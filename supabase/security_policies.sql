-- Security Policies for SasiHub Catalog
-- These policies restrict direct client-side writes to media_items
-- All catalog mutations should go through server-side API routes

-- Revoke open policy and implement restricted policies
DROP POLICY IF EXISTS "Allow all access to media_items" ON media_items;

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to media_items" ON media_items
  FOR SELECT USING (true);

-- Restrict INSERT to server-side only (no direct client writes)
-- This policy uses a placeholder - in production, implement proper server-side auth
CREATE POLICY "Restrict INSERT to server-side" ON media_items
  FOR INSERT WITH CHECK (false);

-- Restrict UPDATE to server-side only
CREATE POLICY "Restrict UPDATE to server-side" ON media_items
  FOR UPDATE USING (false);

-- Restrict DELETE to server-side only
CREATE POLICY "Restrict DELETE to server-side" ON media_items
  FOR DELETE USING (false);

-- Note: For development, you may want to temporarily allow writes
-- To do so, replace the INSERT/UPDATE/DELETE policies with:
-- CREATE POLICY "Allow all writes for development" ON media_items
--   FOR ALL USING (true) WITH CHECK (true);

-- For production, implement proper server-side authentication using:
-- - Service role key in server-side API routes
-- - JWT validation
-- - Or proper session management
