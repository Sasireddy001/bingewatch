# SasiHub - End-to-End Test Checklist

## Overview
This checklist validates that SasiHub functions correctly as a cloud-synced personal media archive after production deployment.

**Pre-requisites:**
- Production Supabase configured with `admin_sessions` table
- Production Supabase configured with `media_items` table
- Production Vercel environment variables set (`ADMIN_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY`)
- Application deployed to production

---

## Phase 0: Pre-Migration Safety Checks

**⚠️ CRITICAL: Complete these steps BEFORE executing any SQL migration scripts**

### 0.1 Verify Existing Tables
**Purpose:** Check which tables already exist to avoid accidental data loss

**SQL to run in Supabase SQL Editor:**
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

**Verification:**
- [ ] Run the SQL query above
- [ ] Document all existing tables
- [ ] Note if `admin_sessions` already exists
- [ ] Note if `media_items` already exists
- [ ] Note if `collections` already exists
- [ ] If `media_items` exists, proceed to 0.2 to check data
- [ ] If `media_items` does not exist, it's safe to create it via migration

### 0.2 Verify Existing Data (Rollback Point)
**Purpose:** Document existing data counts before migration for rollback capability

**SQL to run in Supabase SQL Editor:**
```sql
-- Count media_items
SELECT COUNT(*) as media_items_count FROM media_items;

-- Count collections
SELECT COUNT(*) as collections_count FROM collections;

-- Sample media_items data (first 5 rows)
SELECT id, title, type, year, rating
FROM media_items
LIMIT 5;

-- Sample collections data (first 5 rows)
SELECT id, name, description
FROM collections
LIMIT 5;
```

**Verification:**
- [ ] Run the SQL queries above
- [ ] Document `media_items_count`: _______
- [ ] Document `collections_count`: _______
- [ ] Save sample data output to a file (for rollback reference)
- [ ] If counts are 0, migration is safe
- [ ] If counts are > 0, review data before proceeding

### 0.3 Review Migration Script
**Purpose:** Ensure migration script won't drop or recreate existing tables

**Action:**
- [ ] Open `supabase/security_policies.sql`
- [ ] Verify it uses `CREATE TABLE IF NOT EXISTS` for new tables
- [ ] Verify it does NOT use `DROP TABLE` for existing tables
- [ ] Verify it only adds RLS policies, not schema changes
- [ ] If script drops tables, modify it to preserve existing data

### 0.4 Rollback Plan
**Purpose:** Have a plan to revert if migration fails

**Document rollback steps:**
- [ ] If `admin_sessions` creation fails: DROP TABLE admin_sessions;
- [ ] If RLS policies fail: DROP POLICY ... ON table_name;
- [ ] If data is lost: Restore from backup (if available)
- [ ] Document backup location: _______________

**Rollback SQL (save this):**
```sql
-- If needed, drop admin_sessions table
DROP TABLE IF EXISTS admin_sessions;

-- If needed, drop RLS policies
DROP POLICY IF EXISTS "Deny all client access to admin_sessions" ON admin_sessions;
DROP POLICY IF EXISTS "Allow read access to media_items" ON media_items;
DROP POLICY IF EXISTS "Restrict INSERT to server-side" ON media_items;
DROP POLICY IF EXISTS "Restrict UPDATE to server-side" ON media_items;
DROP POLICY IF EXISTS "Restrict DELETE to server-side" ON media_items;
```

---

## Phase 1: Production Configuration

### 1.1 Supabase Database Setup
- [ ] Execute `supabase/security_policies.sql` in production Supabase (only after Phase 0 complete)
- [ ] Verify `admin_sessions` table exists with columns: `token`, `email`, `created_at`, `expires_at`
- [ ] Verify `media_items` table exists
- [ ] Verify `collections` table exists
- [ ] Verify RLS is enabled on `admin_sessions`
- [ ] Verify RLS is enabled on `media_items`
- [ ] Verify RLS policy "Deny all client access to admin_sessions" exists
- [ ] Verify RLS policy "Allow read access to media_items" exists
- [ ] Verify RLS policy "Restrict INSERT to server-side" on media_items exists
- [ ] Verify RLS policy "Restrict UPDATE to server-side" on media_items exists
- [ ] Verify RLS policy "Restrict DELETE to server-side" on media_items exists

### 1.2 Vercel Environment Variables

**Required Variables (Production):**
- [ ] `ADMIN_EMAIL` = `sasidharmopuru@gmail.com`
- [ ] `ADMIN_PASSWORD` = [Strong password - see recommendation below]
- [ ] `NEXT_PUBLIC_SUPABASE_URL` = `https://gkvidlpyickofzkuynib.supabase.co`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` = [From Supabase dashboard]
- [ ] `SUPABASE_SERVICE_ROLE_KEY` = [From Supabase dashboard - service_role key]

**Password Recommendation:**
Use a strong, unique password. Examples:
- `SasiHub#2026!Archive@Secure`
- Generate a completely random password from a password manager
- Do NOT reuse passwords from other accounts
- Minimum 16 characters, mix of uppercase, lowercase, numbers, symbols

**Verification:**
- [ ] No obsolete `BULK_IMPORT_ADMIN_TOKEN` variable exists
- [ ] No secrets hardcoded in source code
- [ ] No secrets in `NEXT_PUBLIC_*` variables
- [ ] `ADMIN_PASSWORD` is NOT prefixed with `NEXT_PUBLIC_`
- [ ] `SUPABASE_SERVICE_ROLE_KEY` is NOT prefixed with `NEXT_PUBLIC_`

### 1.3 Deployment
- [ ] Latest code pushed to GitHub
- [ ] Vercel deployment successful
- [ ] Production URL accessible
- [ ] No build errors in Vercel dashboard
- [ ] No runtime errors in Vercel logs

### 1.4 First Production Smoke Test
**Purpose:** Quick validation that writes are working after deployment

**Test:**
- [ ] Login to production site with configured credentials
- [ ] Refresh page (verify session persists)
- [ ] Navigate to Admin panel
- [ ] Add a test movie: "The Prestige"
- [ ] Verify item appears in application

**Database Verification:**
Run this SQL in Supabase SQL Editor:
```sql
SELECT *
FROM media_items
WHERE title = 'The Prestige';
```

- [ ] Row exists in `media_items` table
- [ ] Row has correct title, type, year
- [ ] If row exists → writes are working ✅
- [ ] If row does not exist → investigate write path

**Cleanup:**
- [ ] Delete "The Prestige" test item after verification
- [ ] Verify row removed from database

### 1.5 Most Important Test: Cross-Device Synchronization
**Purpose:** Verify the main goal of the migration - cloud-synced catalog

**Test Scenario:**

**Device A (Phone):**
- [ ] Login to production site
- [ ] Navigate to Admin panel
- [ ] Add movie: "The Prestige"
- [ ] Verify item appears on Device A

**Device B (Laptop):**
- [ ] Login to production site
- [ ] Refresh page
- [ ] Navigate to catalog
- [ ] **Expected:** "The Prestige" appears

**Database Verification:**
```sql
SELECT *
FROM media_items
WHERE title = 'The Prestige';
```

- [ ] Row exists in `media_items` table
- [ ] Row visible on both devices

**If this works:**
- ✅ Cross-device synchronization achieved
- ✅ SasiHub is now a true cloud-synced personal media archive
- ✅ Main migration goal complete

**If this fails:**
- ⚠️ Investigate Supabase sync
- ⚠️ Check `syncFromCloud()` function
- ⚠️ Verify RLS policies allow reads
- ⚠️ Check network requests

**Cleanup:**
- [ ] Delete "The Prestige" from either device
- [ ] Verify item removed from both devices
- [ ] Verify row removed from database

---

## Phase 2: Authentication Tests

### 2.1 Valid Login
- [ ] Navigate to `/admin`
- [ ] Enter correct email: `sasidharmopuru@gmail.com`
- [ ] Enter correct password
- [ ] Click "Login"
- [ ] Login succeeds (no error message)
- [ ] Admin panel becomes visible
- [ ] Admin functionality accessible (add item, bulk import, etc.)
- [ ] Session token stored in localStorage as `adminSessionToken`
- [ ] Session row created in Supabase `admin_sessions` table

### 2.2 Invalid Login - Wrong Password
- [ ] Navigate to `/admin`
- [ ] Enter correct email
- [ ] Enter wrong password
- [ ] Click "Login"
- [ ] Login fails (error message displayed)
- [ ] No session token stored in localStorage
- [ ] No session row created in Supabase

### 2.3 Invalid Login - Wrong Email
- [ ] Navigate to `/admin`
- [ ] Enter wrong email
- [ ] Enter correct password
- [ ] Click "Login"
- [ ] Login fails (error message displayed)
- [ ] No session token stored in localStorage
- [ ] No session row created in Supabase

### 2.4 Invalid Login - Empty Fields
- [ ] Navigate to `/admin`
- [ ] Leave email empty
- [ ] Enter password
- [ ] Click "Login"
- [ ] Login fails (error message displayed)
- [ ] Navigate to `/admin`
- [ ] Enter email
- [ ] Leave password empty
- [ ] Click "Login"
- [ ] Login fails (error message displayed)
- [ ] Navigate to `/admin`
- [ ] Leave both fields empty
- [ ] Click "Login"
- [ ] Login fails (error message displayed)

### 2.5 Session Persistence - Page Refresh
- [ ] Login successfully
- [ ] Refresh the page (F5)
- [ ] Session remains valid (still logged in)
- [ ] Admin panel still accessible
- [ ] Session token still in localStorage

### 2.6 Session Persistence - Navigation
- [ ] Login successfully
- [ ] Navigate to `/movies`
- [ ] Navigate to `/anime`
- [ ] Navigate to `/admin`
- [ ] Session remains valid (still logged in)
- [ ] Admin panel accessible

### 2.7 Session Expiry
- [ ] Login successfully
- [ ] Wait 1 hour (or manually expire session in Supabase)
- [ ] Attempt to access admin functionality
- [ ] Session invalid (logged out)
- [ ] Session token removed from localStorage
- [ ] Session row deleted from Supabase

### 2.8 Logout
- [ ] Login successfully
- [ ] Click "Logout"
- [ ] Admin access disappears
- [ ] Session token removed from localStorage
- [ ] Session row deleted from Supabase
- [ ] Redirected to login or home page

### 2.9 Protected API - No Authorization Header
- [ ] Do not login
- [ ] Make POST request to `/api/admin/add-item` without Authorization header
- [ ] Request returns 401 Unauthorized

### 2.10 Protected API - Invalid Token
- [ ] Do not login
- [ ] Make POST request to `/api/admin/add-item` with invalid Authorization header
- [ ] Request returns 403 Forbidden

### 2.11 Protected API - Expired Token
- [ ] Login successfully
- [ ] Manually expire session in Supabase
- [ ] Make POST request to `/api/admin/add-item` with expired token
- [ ] Request returns 403 Forbidden

---

## Phase 3: Catalog Write Tests

### 3.1 Add Movie
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Add Item"
- [ ] Select type: Movie
- [ ] Enter title: "Test Movie E2E"
- [ ] Enter year: "2024"
- [ ] Enter poster URL (valid image)
- [ ] Enter backdrop URL (valid image)
- [ ] Enter description
- [ ] Enter rating: "8.5"
- [ ] Click "Save"
- [ ] Item added successfully (no error)
- [ ] Item appears in application
- [ ] Verify row exists in Supabase `media_items` table
- [ ] Verify row has correct data (title, year, poster, etc.)

### 3.2 Add Anime
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Add Item"
- [ ] Select type: Anime
- [ ] Enter title: "Test Anime E2E"
- [ ] Enter year: "2024"
- [ ] Enter poster URL (valid image)
- [ ] Enter backdrop URL (valid image)
- [ ] Enter description
- [ ] Enter rating: "9.0"
- [ ] Click "Save"
- [ ] Item added successfully (no error)
- [ ] Item appears in application
- [ ] Verify row exists in Supabase `media_items` table
- [ ] Verify row has correct data

### 3.3 Add Series
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Add Item"
- [ ] Select type: Series
- [ ] Enter title: "Test Series E2E"
- [ ] Enter year: "2024"
- [ ] Enter poster URL (valid image)
- [ ] Enter backdrop URL (valid image)
- [ ] Enter description
- [ ] Enter rating: "8.0"
- [ ] Click "Save"
- [ ] Item added successfully (no error)
- [ ] Item appears in application
- [ ] Verify row exists in Supabase `media_items` table
- [ ] Verify row has correct data

### 3.4 Add Game
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Add Item"
- [ ] Select type: Game
- [ ] Enter title: "Test Game E2E"
- [ ] Enter year: "2024"
- [ ] Enter poster URL (valid image)
- [ ] Enter backdrop URL (valid image)
- [ ] Enter description
- [ ] Enter rating: "7.5"
- [ ] Click "Save"
- [ ] Item added successfully (no error)
- [ ] Item appears in application
- [ ] Verify row exists in Supabase `media_items` table
- [ ] Verify row has correct data

### 3.5 Edit Existing Item
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Find "Test Movie E2E" (created in 3.1)
- [ ] Click "Edit"
- [ ] Change title to "Test Movie E2E Edited"
- [ ] Change rating to "9.0"
- [ ] Click "Save"
- [ ] Item updated successfully (no error)
- [ ] Item appears with new title in application
- [ ] Verify row updated in Supabase `media_items` table
- [ ] Verify row has new title and rating

### 3.6 Delete User-Created Item
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Find "Test Movie E2E Edited" (created in 3.1, edited in 3.5)
- [ ] Click "Delete"
- [ ] Confirm deletion
- [ ] Item deleted successfully (no error)
- [ ] Item no longer appears in application
- [ ] Verify row deleted from Supabase `media_items` table

### 3.7 Delete Showcase Item (Should Be Blocked)
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Find a curated showcase item (from `rawShowcaseItems`)
- [ ] Attempt to delete
- [ ] Deletion blocked (error message or button disabled)
- [ ] Showcase item still visible in application
- [ ] Showcase item still in `rawShowcaseItems` (not modified)

### 3.8 Favorite Toggle
- [ ] Navigate to any item page
- [ ] Click "Favorite" (heart icon)
- [ ] Item marked as favorite
- [ ] Navigate to `/favorites`
- [ ] Item appears in favorites list
- [ ] Click "Favorite" again to unfavorite
- [ ] Item removed from favorites
- [ ] Navigate to `/favorites`
- [ ] Item no longer appears

---

## Phase 4: Bulk Smart Import Tests

### 4.1 Import Single Item
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter "The Dark Knight" (movie)
- [ ] Click "Search"
- [ ] Metadata fetched from TMDB
- [ ] Preview shows correct poster, title, year, description
- [ ] Click "Import"
- [ ] Import succeeds (no error)
- [ ] Item appears in application
- [ ] Verify row exists in Supabase `media_items` table
- [ ] No GitHub commit generated
- [ ] `rawShowcaseItems` unchanged

### 4.2 Import 5 Items
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter 5 movie titles (one per line)
- [ ] Click "Search"
- [ ] Metadata fetched for all 5 items
- [ ] Preview shows all 5 items
- [ ] Click "Import All"
- [ ] Import succeeds (no error)
- [ ] All 5 items appear in application
- [ ] Verify 5 rows exist in Supabase `media_items` table
- [ ] No GitHub commits generated
- [ ] `rawShowcaseItems` unchanged

### 4.3 Import 10+ Items
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter 10+ movie titles
- [ ] Click "Search"
- [ ] Metadata fetched for all items
- [ ] Preview shows all items
- [ ] Click "Import All"
- [ ] Import succeeds (no error)
- [ ] All items appear in application
- [ ] Verify all rows exist in Supabase `media_items` table
- [ ] No GitHub commits generated
- [ ] `rawShowcaseItems` unchanged

### 4.4 Duplicate Detection - Against Showcase
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter a title that exists in `rawShowcaseItems` (e.g., "Inception")
- [ ] Click "Search"
- [ ] System detects duplicate
- [ ] Warning displayed: "Item already exists in catalog"
- [ ] Import blocked or user warned
- [ ] No duplicate created

### 4.5 Duplicate Detection - Against Supabase
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter a title that was already imported to Supabase
- [ ] Click "Search"
- [ ] System detects duplicate
- [ ] Warning displayed: "Item already exists in catalog"
- [ ] Import blocked or user warned
- [ ] No duplicate created

### 4.6 Metadata Auto-Fetch - Movie
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter "Interstellar" (movie)
- [ ] Click "Search"
- [ ] TMDB API called
- [ ] Poster URL fetched
- [ ] Backdrop URL fetched
- [ ] Description fetched
- [ ] Year fetched
- [ ] Rating fetched
- [ ] Preview shows all metadata

### 4.7 Metadata Auto-Fetch - Anime
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter "Attack on Titan" (anime)
- [ ] Click "Search"
- [ ] Jikan API called
- [ ] Poster URL fetched
- [ ] Description fetched
- [ ] Year fetched
- [ ] Rating fetched
- [ ] Preview shows all metadata

### 4.8 Metadata Auto-Fetch - Game
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter "The Legend of Zelda" (game)
- [ ] Click "Search"
- [ ] RAWG API called
- [ ] Poster URL fetched
- [ ] Description fetched
- [ ] Year fetched
- [ ] Rating fetched
- [ ] Preview shows all metadata

### 4.9 Invalid Entries Rejected
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter "NonExistentMovie12345"
- [ ] Click "Search"
- [ ] API returns no results
- [ ] Error displayed: "No results found"
- [ ] Import blocked

### 4.10 Edit Before Import
- [ ] Login successfully
- [ ] Navigate to Admin panel
- [ ] Click "Bulk Smart Import"
- [ ] Enter a movie title
- [ ] Click "Search"
- [ ] Metadata fetched
- [ ] Edit title in preview
- [ ] Edit rating in preview
- [ ] Click "Import"
- [ ] Item imported with edited values
- [ ] Verify row in Supabase has edited values

---

## Phase 5: Cross-Device Sync Tests

### 5.1 Phone → Laptop Sync (Add)
**Phone:**
- [ ] Login successfully
- [ ] Add movie: "Test Movie Phone"
- [ ] Verify movie appears on phone

**Laptop:**
- [ ] Login successfully
- [ ] Refresh page
- [ ] Verify "Test Movie Phone" appears
- [ ] Verify movie exists in Supabase `media_items` table

### 5.2 Laptop → Phone Sync (Edit)
**Laptop:**
- [ ] Login successfully
- [ ] Find "Test Movie Phone"
- [ ] Edit title to "Test Movie Phone Edited"
- [ ] Edit rating to "9.5"
- [ ] Save changes
- [ ] Verify changes appear on laptop

**Phone:**
- [ ] Refresh page
- [ ] Verify title changed to "Test Movie Phone Edited"
- [ ] Verify rating changed to "9.5"
- [ ] Verify changes in Supabase `media_items` table

### 5.3 Phone → Laptop Sync (Delete)
**Phone:**
- [ ] Login successfully
- [ ] Find "Test Movie Phone Edited"
- [ ] Delete item
- [ ] Verify item removed from phone

**Laptop:**
- [ ] Refresh page
- [ ] Verify "Test Movie Phone Edited" no longer appears
- [ ] Verify row deleted from Supabase `media_items` table

### 5.4 Browser Refresh
- [ ] Login successfully
- [ ] Add item
- [ ] Refresh page (F5)
- [ ] Item still visible

### 5.5 Browser Restart
- [ ] Login successfully
- [ ] Add item
- [ ] Close browser completely
- [ ] Reopen browser
- [ ] Navigate to SasiHub
- [ ] Item still visible

### 5.6 Cache Clear
- [ ] Login successfully
- [ ] Add item
- [ ] Clear browser cache
- [ ] Refresh page
- [ ] Item still visible (loaded from Supabase)

### 5.7 Incognito Window
- [ ] Login successfully in normal window
- [ ] Add item
- [ ] Open incognito/private window
- [ ] Navigate to SasiHub
- [ ] Login in incognito
- [ ] Item visible in incognito

### 5.8 New Device
- [ ] Login successfully on Device A
- [ ] Add item
- [ ] Login on Device B (different device)
- [ ] Item visible on Device B

---

## Phase 6: Data Persistence Tests

### 6.1 Browser Refresh Persistence
- [ ] Add item
- [ ] Refresh page
- [ ] Item still visible
- [ ] Item data unchanged

### 6.2 Browser Restart Persistence
- [ ] Add item
- [ ] Close browser
- [ ] Reopen browser
- [ ] Navigate to SasiHub
- [ ] Item still visible
- [ ] Item data unchanged

### 6.3 Cache Clear Persistence
- [ ] Add item
- [ ] Clear browser cache
- [ ] Refresh page
- [ ] Item still visible (loaded from Supabase)
- [ ] Item data unchanged

### 6.4 Incognito Persistence
- [ ] Add item in normal window
- [ ] Open incognito window
- [ ] Login in incognito
- [ ] Item visible in incognito
- [ ] Item data unchanged

### 6.5 New Device Persistence
- [ ] Add item on Device A
- [ ] Login on Device B
- [ ] Item visible on Device B
- [ ] Item data unchanged

---

## Phase 7: Security Tests

### 7.1 Direct API Call - No Session
- [ ] Do not login
- [ ] Make POST request to `/api/admin/add-item` without Authorization header
- [ ] Request returns 401 Unauthorized
- [ ] No item added to Supabase

### 7.2 Direct API Call - Invalid Token
- [ ] Do not login
- [ ] Make POST request to `/api/admin/add-item` with `Authorization: Bearer invalid_token`
- [ ] Request returns 403 Forbidden
- [ ] No item added to Supabase

### 7.3 Direct API Call - Expired Token
- [ ] Login successfully
- [ ] Manually expire session in Supabase
- [ ] Make POST request to `/api/admin/add-item` with expired token
- [ ] Request returns 403 Forbidden
- [ ] No item added to Supabase

### 7.4 RLS Blocks Browser-Side Writes
- [ ] Open browser console
- [ ] Attempt to insert into `media_items` using anon client
- [ ] Insert blocked by RLS
- [ ] Error returned

### 7.5 Service-Role APIs Function
- [ ] Login successfully
- [ ] Add item via admin panel
- [ ] Item added successfully
- [ ] Verify service-role client bypassed RLS

### 7.6 Session Token Not Exposed
- [ ] Login successfully
- [ ] Check network requests
- [ ] Session token not in URL
- [ ] Session token not in response body (except login)
- [ ] Session token only in Authorization header

### 7.7 Service Role Key Not Exposed
- [ ] Check browser console
- [ ] `SUPABASE_SERVICE_ROLE_KEY` not accessible
- [ ] Check network requests
- [ ] Service role key not in any response
- [ ] Service role key not in client-side code

---

## Phase 8: Regression Tests

### 8.1 Curated Showcase Items Intact
- [ ] Navigate to `/movies`
- [ ] Verify curated movies still visible
- [ ] Navigate to `/anime`
- [ ] Verify curated anime still visible
- [ ] Navigate to `/series`
- [ ] Verify curated series still visible
- [ ] Navigate to `/games`
- [ ] Verify curated games still visible
- [ ] Count items: should be ~160 showcase items
- [ ] Verify `rawShowcaseItems.ts` not modified

### 8.2 Movies Page Works
- [ ] Navigate to `/movies`
- [ ] Page loads without errors
- [ ] Movies displayed correctly
- [ ] Posters visible
- [ ] Click on movie → details page loads

### 8.3 Anime Page Works
- [ ] Navigate to `/anime`
- [ ] Page loads without errors
- [ ] Anime displayed correctly
- [ ] Posters visible
- [ ] Click on anime → details page loads

### 8.4 Series Page Works
- [ ] Navigate to `/series`
- [ ] Page loads without errors
- [ ] Series displayed correctly
- [ ] Posters visible
- [ ] Click on series → details page loads

### 8.5 Games Page Works
- [ ] Navigate to `/games`
- [ ] Page loads without errors
- [ ] Games displayed correctly
- [ ] Posters visible
- [ ] Click on game → details page loads

### 8.6 Collections Page Works
- [ ] Navigate to `/collections`
- [ ] Page loads without errors
- [ ] Collections displayed correctly
- [ ] Click on collection → items visible

### 8.7 Search Works
- [ ] Navigate to `/search`
- [ ] Enter search term
- [ ] Search results displayed
- [ ] Results include both showcase and Supabase items

### 8.8 Favorites Work
- [ ] Navigate to any item
- [ ] Click favorite
- [ ] Navigate to `/favorites`
- [ ] Item appears in favorites
- [ ] Unfavorite item
- [ ] Item removed from favorites

### 8.9 Timeline Works
- [ ] Navigate to `/timeline`
- [ ] Page loads without errors
- [ ] Timeline displayed correctly
- [ ] Items ordered chronologically

### 8.10 Masterpiece Vault Works
- [ ] Navigate to `/masterpiece-vault`
- [ ] Page loads without errors
- [ ] High-rated items displayed
- [ ] Only items with rating ≥ 9.0 visible

### 8.11 Music Page Works
- [ ] Navigate to `/music`
- [ ] Page loads without errors
- [ ] Music items displayed
- [ ] Audio playback works
- [ ] Upload works (if tested)

### 8.12 Statistics Page Works
- [ ] Navigate to `/statistics`
- [ ] Page loads without errors
- [ ] Statistics displayed correctly
- [ ] Counts accurate

---

## Phase 9: Performance Tests

### 9.1 Page Load Time
- [ ] Navigate to `/movies`
- [ ] Page loads within 3 seconds
- [ ] Navigate to `/anime`
- [ ] Page loads within 3 seconds
- [ ] Navigate to `/series`
- [ ] Page loads within 3 seconds

### 9.2 Bulk Import Performance
- [ ] Import 10 items
- [ ] Import completes within 30 seconds
- [ ] Import 50 items
- [ ] Import completes within 2 minutes

### 9.3 Search Performance
- [ ] Enter search term
- [ ] Results appear within 2 seconds

---

## Phase 10: Mobile Tests

### 10.1 Mobile Admin Navigation
- [ ] Open SasiHub on mobile
- [ ] Navigate to `/admin`
- [ ] Login form accessible
- [ ] Admin panel accessible after login
- [ ] Add item button visible and clickable
- [ ] Bulk import button visible and clickable

### 10.2 Mobile Catalog Navigation
- [ ] Navigate to `/movies` on mobile
- [ ] Movies displayed correctly
- [ ] Touch interactions work
- [ ] Navigate to item details
- [ ] Details page loads correctly

### 10.3 Mobile Responsive Design
- [ ] Check all pages on mobile
- [ ] Layout adapts to mobile screen
- [ ] No horizontal scrolling
- [ ] Text readable
- [ ] Buttons clickable

---

## Phase 11: Cleanup

### 11.1 Remove Test Items
- [ ] Delete "Test Movie Phone" (or equivalent test items)
- [ ] Delete "Test Anime E2E"
- [ ] Delete "Test Series E2E"
- [ ] Delete "Test Game E2E"
- [ ] Delete any bulk import test items
- [ ] Verify test items removed from Supabase
- [ ] Verify test items removed from application

### 11.2 Verify Final State
- [ ] Curated showcase items intact (~160 items)
- [ ] No test items remaining
- [ ] Application functioning normally
- [ ] No errors in console
- [ ] No errors in Vercel logs

---

## Test Results Summary

**Date:** _______________
**Tester:** _______________
**Environment:** Production / Staging / Local

| Phase | Status | Notes |
|-------|--------|-------|
| Phase 0: Pre-Migration Safety Checks | ☐ Pass ☐ Fail | |
| Phase 1: Production Configuration | ☐ Pass ☐ Fail | |
| Phase 1.4: First Production Smoke Test | ☐ Pass ☐ Fail | |
| Phase 1.5: Cross-Device Synchronization (Critical) | ☐ Pass ☐ Fail | |
| Phase 2: Authentication | ☐ Pass ☐ Fail | |
| Phase 3: Catalog Write Tests | ☐ Pass ☐ Fail | |
| Phase 4: Bulk Smart Import | ☐ Pass ☐ Fail | |
| Phase 5: Cross-Device Sync | ☐ Pass ☐ Fail | |
| Phase 6: Data Persistence | ☐ Pass ☐ Fail | |
| Phase 7: Security | ☐ Pass ☐ Fail | |
| Phase 8: Regression | ☐ Pass ☐ Fail | |
| Phase 9: Performance | ☐ Pass ☐ Fail | |
| Phase 10: Mobile | ☐ Pass ☐ Fail | |
| Phase 11: Cleanup | ☐ Pass ☐ Fail | |

**Overall Result:** ☐ PASS ☐ FAIL

**Blockers:**
1.
2.
3.

**Issues Found:**
1.
2.
3.

**Recommendations:**
1.
2.
3.

---

## Post-Migration Roadmap

**If Phase 1.5 (Cross-Device Synchronization) PASSES:**

✅ **Milestone Achieved:** SasiHub is now a true cloud-synced personal media archive

**Recommended Next Steps (in order):**

1. **Complete E2E Validation**
   - Finish remaining test phases (2-11)
   - Document any issues found
   - Fix any blocking issues

2. **Implement Audit Logging**
   - Create `admin_audit_log` table
   - Track: Login, Logout, Add Item, Edit Item, Delete Item, Bulk Import
   - Fields: id, action, item_id, item_title, timestamp, session_id
   - Create audit log viewer in admin panel

3. **Implement Bulk Edit**
   - Select multiple items
   - Update common fields (tags, collection, etc.)
   - Save once

4. **Implement Import/Export Catalog**
   - Export catalog as JSON
   - Import catalog from JSON
   - Useful for backups before major changes

5. **Implement PWA Support**
   - Add manifest.json
   - Enable service worker
   - Allow installation to home screen

6. **Implement Progress Tracking**
   - Movie: Watched/Unwatched
   - Series: Season X Episode Y
   - Game: X% Complete

**Postpone Until Stable:**
- Spotify Integration
- Steam Integration
- Letterboxd Integration
- MyAnimeList Integration
- GraphQL
- Webhooks
- CLI
- 2FA
- Music enhancements (focus on existing features only)

**If Phase 1.5 (Cross-Device Synchronization) FAILS:**

⚠️ **Immediate Actions:**
1. Investigate Supabase sync (`syncFromCloud()` function)
2. Verify RLS policies allow reads
3. Check network requests in browser console
4. Verify Supabase credentials are correct
5. Test with a simple direct query to Supabase
6. Do not proceed with new features until sync works

---

## Quick Reference: Critical SQL Queries

**Check existing tables:**
```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

**Count existing data:**
```sql
SELECT COUNT(*) FROM media_items;
SELECT COUNT(*) FROM collections;
```

**Verify item exists:**
```sql
SELECT * FROM media_items WHERE title = 'The Prestige';
```

**Check sessions:**
```sql
SELECT * FROM admin_sessions;
```

**Rollback RLS policies:**
```sql
DROP POLICY IF EXISTS "Deny all client access to admin_sessions" ON admin_sessions;
DROP POLICY IF EXISTS "Allow read access to media_items" ON media_items;
DROP POLICY IF EXISTS "Restrict INSERT to server-side" ON media_items;
DROP POLICY IF EXISTS "Restrict UPDATE to server-side" ON media_items;
DROP POLICY IF EXISTS "Restrict DELETE to server-side" ON media_items;
```

**Drop admin_sessions table:**
```sql
DROP TABLE IF EXISTS admin_sessions;
```
