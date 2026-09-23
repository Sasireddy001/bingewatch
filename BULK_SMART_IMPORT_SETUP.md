# Bulk Smart Import Wizard - Supabase Setup

## Overview
The Bulk Smart Import Wizard allows you to add 10-50 items to your dynamic catalog in a single operation. It uses Supabase for persistence, which automatically syncs across all devices.

## Architecture

### Catalog Layers
1. **Curated Catalog** (`rawShowcaseItems` in `mediaStore.ts`)
   - ~160 permanent curated items
   - Deployed with the application via Vercel
   - Never modified by Bulk Smart Import

2. **Dynamic Catalog** (Supabase `media_items` table)
   - User-added items via Admin Panel
   - Bulk Smart Import writes here
   - Synced across all devices via `syncFromCloud()`

### Data Flow
```
Bulk Smart Import
    ↓
/api/bulk-import (POST)
    ↓
Supabase media_items table
    ↓
syncFromCloud() (automatic on page load)
    ↓
Zustand store (merged with showcase items)
    ↓
UI (all devices)
```

## Critical Features Implemented

### ✅ 1. Duplicate Protection
- **Detection:** Checks title + year + type against BOTH showcase items AND Supabase items
- **Behavior:** Filters out duplicates and reports them to user
- **Example:** "Skipped 2 duplicate items: Fight Club (1999), Attack on Titan (2013)"

### ✅ 2. Item Structure Validation
- **Pre-insertion Check:** Validates item structure before Supabase insert
- **Required Fields:** title, type, releaseYear, status, poster, banner
- **Type Checks:** Arrays for genres/tags/collections, numbers for ratings/runtime, boolean for isFavorite
- **Enum Validation:** Validates type (movie/anime/series/game/music) and status (watching/playing/completed/planned/dropped)
- **Behavior:** Reports validation errors per item, continues with valid items

### ✅ 3. Partial Failure Safety
- **Per-item Tracking:** Reports exact counts for added, skipped, and failed items
- **Error Reporting:** Lists specific errors for each failed item
- **No False Success:** Never claims success for items that weren't persisted
- **Example:** "Successfully imported 47 items. Skipped 2 duplicates. Failed 1 item."

### ✅ 4. Rate Limiting
- **Exponential Backoff:** 1s to 5s delay between metadata API calls
- **Strategy:** Prevents TMDB/Jikan/RAWG throttling on large imports
- **Safe for:** 10-50 item imports

### ✅ 5. Cross-Device Sync
- **Automatic:** Items appear on all devices after next `syncFromCloud()`
- **No Deployment:** No GitHub commit or Vercel deployment required
- **Instant:** Supabase syncs data in real-time

### ✅ 6. Security
- **Admin Protection:** Requires admin email authentication
- **Supabase RLS:** Row Level Security enabled with open policies
- **No Secret Exposure:** Supabase anon key is public-safe, service key not used
- **Server-side Validation:** All validation happens on the server

## Required Supabase Configuration

### Environment Variables
Add these to your Vercel environment variables:

| Variable | Type | Value |
|----------|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Config | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config | Your Supabase anon/public key |

### Database Schema
The following tables must exist in Supabase:

#### `media_items` table
```sql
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
```

#### `collections` table
```sql
CREATE TABLE collections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  createdAt TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Row Level Security
RLS is enabled with open policies for development:

```sql
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to media_items" ON media_items
  FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to collections" ON collections
  FOR ALL USING (true) WITH CHECK (true);
```

## End-to-End Flow

### 1. Admin pastes 10-50 titles
- Open Admin Panel
- Click "Bulk Smart Import" button
- Choose input mode (Text or CSV)
- Paste titles (one per line) or CSV data

### 2. Metadata is generated/fetched
- System auto-detects item types (Movie, Anime, Series, Game, Music)
- Fetches metadata from APIs (TMDB, Jikan, RAWG) with exponential backoff
- Falls back to manual entries if APIs fail
- Applies intelligence layer (auto-tags, auto-categorize, auto-collections)

### 3. Duplicate Detection
- Loads existing items from Supabase
- Loads showcase items from `rawShowcaseItems`
- Compares title + year + type against BOTH sources
- Filters out duplicates
- Reports filtered items to user

### 4. Item Validation
- Validates each item structure
- Checks required fields
- Validates enum values
- Reports validation errors per item

### 5. Backend inserts into Supabase
- API validates and inserts items into `media_items` table
- Per-item error tracking
- Reports exact success/failure counts
- No false success reporting

### 6. Automatic sync to all devices
- `syncFromCloud()` runs automatically on page load
- Merges showcase items + Supabase items
- Supabase items take precedence by ID
- All devices receive updated catalog

## Duplicate Prevention

**Detection Logic:**
- Compares: title (case-insensitive) + year + type
- Checks against BOTH showcase items AND Supabase items
- Example: "Fight Club" (1999, movie) = duplicate
- Example: "Fight Club" (1999, anime) = NOT duplicate

**Behavior:**
- Duplicates are filtered out before insert
- User is notified of filtered items
- No duplicate records created in Supabase

## Error Handling

**Partial Failure:**
- Per-item error tracking
- Continues with valid items even if some fail
- Reports specific errors for each failed item
- Never claims success for failed items

**Error Types Handled:**
- Supabase unavailable
- Authentication failure
- Permission/RLS failure
- Malformed item
- Duplicate
- Network failure
- Provider metadata failure
- Invalid enum
- Missing required fields
- Database constraint violation
- Timeout

## Troubleshooting

### Error: "Supabase not configured"
- Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to environment variables
- Restart the development server

### Error: "Failed to load existing items from Supabase"
- Check Supabase URL and anon key
- Verify `media_items` table exists
- Check RLS policies

### Error: "All items are duplicates"
- Review the duplicate list
- Check if items already exist in catalog (showcase or Supabase)
- Adjust year or type if needed

### Error: "Item structure validation failed"
- Review the error details
- Check required fields are present
- Verify enum values are correct

### Items not appearing on other devices
- Wait for `syncFromCloud()` to run (automatic on page load)
- Check Supabase table to confirm items were inserted
- Refresh the page on other devices

### API Rate Limiting
- System uses exponential backoff (1s to 5s)
- For 50+ items, consider splitting into smaller batches
- Check API key quotas if issues persist

## Security Notes

- ✅ Admin protection via email authentication
- ✅ Supabase anon key is public-safe
- ✅ No service role keys exposed to browser
- ✅ Server-side validation on all inserts
- ✅ RLS policies enabled on Supabase tables

## Recommended Usage

**Use Bulk Smart Import for:**
- User additions to dynamic catalog
- Items you want to sync across devices
- 10-50 items per batch
- Temporary or experimental additions

**Use Manual Showcase Editing for:**
- Curated archive entries (Fight Club, Interstellar, Dark, etc.)
- Items you consider permanent
- 2-5 items per month (reasonable for this workflow)

## Known Limitations

1. **No Atomic Bulk Insert:** Items are inserted one-by-one, not in a single transaction
2. **Per-item Error Tracking:** Some items may succeed while others fail
3. **Manual Sync Required:** Other devices need to refresh or navigate to trigger sync
4. **RLS Policies:** Current policies are open for development; may need tightening for production
