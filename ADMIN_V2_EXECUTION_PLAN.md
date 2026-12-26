# SASIHUB ADMIN V2 - EXECUTION PLAN

## STATUS: IN PROGRESS

**Current Branch**: `admin-v2-complete-rebuild`
**Last Commit**: `ffffcb1` - "Implement catalog resolver foundation"
**Completed**: Phase 1 (Audit), Phase 2 (Branch Creation), Catalog Resolver Foundation

---

## COMPLETED WORK

### Phase 1: Audit ✅
- Created comprehensive audit report (`ADMIN_V2_AUDIT.md`)
- Identified all critical problems
- Mapped existing functionality
- Defined required persistence model
- Created dependency map

### Phase 2: Safe Development ✅
- Created branch: `admin-v2-complete-rebuild`
- Committed audit report
- Created rollback point

### Phase 3: Foundation ✅
- Created `src/lib/catalogResolver.ts` with three-layer persistence model
- Created `supabase-migration-admin-v2.sql` with required tables
- Implemented override system foundation
- Implemented soft delete foundation
- Implemented activity logging foundation

---

## REMAINING WORK

### IMMEDIATE NEXT STEPS (Priority 1)

#### 1. Run Database Migration
**Action Required**: Run `supabase-migration-admin-v2.sql` in Supabase SQL Editor

**Tables Created**:
- `media_item_overrides` - Stores modifications to static items
- `deleted_items` - Stores soft-deleted items
- `activity_log` - Tracks all admin changes
- `admin_sessions` - Session management
- Additional columns on `collections` table

**Verification**:
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('media_item_overrides', 'deleted_items', 'activity_log', 'admin_sessions');
```

#### 2. Update Media Store to Use Catalog Resolver
**File**: `src/store/mediaStore.ts`

**Changes Required**:
- Import `resolveCatalog` from catalogResolver
- Replace `rawShowcaseItems` loading with `resolveCatalog()`
- Update `addItem` to call `saveOverride` for static items
- Update `updateItem` to call `saveOverride` for static items
- Update `deleteItem` to call `softDeleteItem` for static items

**Impact**: All pages will immediately use the unified catalog

#### 3. Create Activity Logger
**File**: `src/lib/activityLogger.ts`

**Functionality**:
```typescript
export async function logActivity(params: {
  action: string;
  itemId?: string;
  itemType?: string;
  changedFields?: string[];
  previousValues?: any;
  newValues?: any;
  performedBy: string;
  metadata?: any;
}): Promise<void>
```

**Integration**: Call this from all admin API routes

---

## PHASE-BY-PHASE IMPLEMENTATION GUIDE

### Phase 4: Admin Navigation Structure
**Priority**: HIGH
**Estimated Time**: 2-3 hours

**Create**: `src/app/admin/layout.tsx`

**Sidebar Navigation**:
```tsx
<Sidebar>
  <NavItem icon={LayoutDashboard} label="Overview" href="/admin/overview" />
  <NavItem icon={Database} label="Media Library" href="/admin/library" />
  <NavItem icon={Plus} label="Add Item" href="/admin/add" />
  <NavItem icon={Upload} label="Bulk Import" href="/admin/bulk-import" />
  <NavItem icon={Folder} label="Collections" href="/admin/collections" />
  <NavItem icon={Heart} label="Favorites" href="/admin/favorites" />
  <NavItem icon={Sparkles} label="Masterpieces" href="/admin/masterpieces" />
  <NavItem icon={Clock} label="Watch History" href="/admin/history" />
  <NavItem icon={Music} label="Music" href="/admin/music" />
  <NavItem icon={Image} label="Artwork" href="/admin/artwork" />
  <NavItem icon={Download} label="Import/Export" href="/admin/import-export" />
  <NavItem icon={History} label="Activity" href="/admin/activity" />
  <NavItem icon={Settings} label="Settings" href="/admin/settings" />
</Sidebar>
```

**Mobile**: Bottom navigation drawer

---

### Phase 5: Admin Overview Page
**Priority**: HIGH
**Estimated Time**: 2-3 hours

**Create**: `src/app/admin/overview/page.tsx`

**Statistics Cards** (from actual catalog data):
```tsx
<StatsGrid>
  <StatCard label="Total Items" value={items.length} />
  <StatCard label="Movies" value={movies.length} />
  <StatCard label="Anime" value={anime.length} />
  <StatCard label="Series" value={series.length} />
  <StatCard label="Games" value={games.length} />
  <StatCard label="Music" value={music.length} />
  <StatCard label="Collections" value={collections.length} />
  <StatCard label="Favorites" value={favorites.length} />
  <StatCard label="Masterpieces" value={masterpieces.length} />
</StatsGrid>
```

**Recent Activity**:
- Load from `activity_log` table
- Show last 10 actions
- Display: action, item, timestamp

**Quick Actions**:
- Add Item button
- Bulk Import button
- Export Backup button

---

### Phase 6: Media Library
**Priority**: CRITICAL
**Estimated Time**: 4-6 hours

**Create**: `src/app/admin/library/page.tsx`

**Desktop**: Professional data table
- Columns: Poster, Title, Type, Year, Rating, Status, Favorite, Actions
- Search: By title
- Filters: Type, Status, Favorite, Genre, Year
- Sort: Recently Added, Title, Year, Rating
- Pagination: 25-50 items per page

**Mobile**: Responsive cards
- Poster + Title + Type + Rating
- Swipe actions for quick edit/delete

**Actions per item**:
- Edit
- Duplicate
- Delete (with confirmation)
- View Details

**TanStack Table** recommended for desktop view

---

### Phase 7: Add New Item
**Priority**: HIGH
**Estimated Time**: 3-4 hours

**Create**: `src/app/admin/add/page.tsx`

**Workflow**:
1. Select media type (dropdown)
2. Enter title (text input)
3. Search provider (TMDB/Jikan/RAWG)
4. Display results (cards with posters)
5. Select result
6. Fetch complete metadata
7. Review artwork (preview)
8. Enter personal details (form)
9. Save

**Form Fields** (conditional by type):
- Common: Title, Description, Type, Genre, Tags, Language, Release Year
- Movies: Director, Cast, Runtime, Studio
- Series: Creators, Seasons, Episodes, Network, Status
- Anime: Studio, Episodes, Seasons, Source Material
- Games: Developer, Publisher, Platforms, Playtime
- Music: Artist, Album, Duration, Genre

**Personal Fields**:
- Personal Rating (0-10, decimal)
- Personal Review
- Why It Mattered
- Favorite Character
- Favorite Scene
- Watch Status
- Tags
- Collections

---

### Phase 8: Complete Metadata Editor
**Priority**: CRITICAL
**Estimated Time**: 4-5 hours

**Create**: `src/app/admin/edit/[id]/page.tsx`

**Features**:
- Load all current values
- Conditional fields by media type
- Artwork preview and replacement
- Personal rating with slider
- Tags input with autocomplete
- Collections multi-select
- Unsaved changes indicator
- Cancel with confirmation

**Validation**:
- Required fields
- Rating range (0-10)
- URL validation for images
- Year range validation

**Save Behavior**:
- Validate input
- Show unsaved changes
- Save to appropriate storage (override for static, direct for admin-created)
- Confirm server success
- Update application state
- Refresh affected views
- Show success notification

---

### Phase 9: Ratings and Personal Curation
**Priority**: MEDIUM
**Estimated Time**: 2-3 hours

**Fields to Add**:
- Masterpiece Score (0-10)
- Rewatch Value (0-10)
- Emotional Impact (0-10)
- Storytelling Quality (0-10)
- Soundtrack Quality (0-10)
- Visual Quality (0-10)
- Ending Quality (0-10)

**Implementation**:
- Add to MediaItem type (already exists)
- Add to edit form (collapsible section)
- Display in detail pages
- Sort/filter by these scores

---

### Phase 10: Artwork Management
**Priority**: HIGH
**Estimated Time**: 3-4 hours

**Create**: `src/app/admin/artwork/[id]/page.tsx`

**Features**:
- Show current poster and backdrop
- Search alternative artwork from provider
- Preview artwork before selection
- Upload custom artwork (Vercel Blob)
- Restore previous artwork
- Validate artwork matches item (use provider ID, not title)

**Validation**:
- Correct title
- Correct media type
- Correct provider ID
- Correct image association

**Prevent**: Title similarity matching (use stable IDs)

---

### Phase 11: Permanent Persistence (CRITICAL)
**Status**: Foundation complete, integration needed

**Integration Required**:
1. Update mediaStore to use catalogResolver
2. Update all admin API routes to use catalogResolver
3. Test persistence across refreshes
4. Test persistence across devices

**Validation**:
- Edit Fight Club rating → refresh → rating persists
- Add new item → refresh → item persists
- Delete item → refresh → item gone
- Restore item → refresh → item back

---

### Phase 12: Single Catalog Resolver
**Status**: Foundation complete, integration needed

**Integration Required**:
1. Update all public pages to use `resolveCatalog()`
2. Remove direct mediaStore usage
3. Add catalog resolver to page-level data fetching
4. Test consistency across all pages

**Pages to Update**:
- `/` (Home)
- `/movies`
- `/movies/[id]`
- `/anime`
- `/anime/[id]`
- `/series`
- `/series/[id]`
- `/games`
- `/games/[id]`
- `/music`
- `/music/[id]`
- `/collections/[id]`
- `/favorites`
- `/masterpiece-vault`
- `/search`

---

### Phase 13: Save Behavior
**Priority**: CRITICAL
**Estimated Time**: 2-3 hours

**Implementation**:
1. Load current values
2. Allow changes
3. Validate input
4. Show unsaved changes indicator
5. Save to persistent storage
6. Confirm server success
7. Update application state
8. Refresh affected views
9. Show success notification

**Error Handling**:
- Preserve unsaved form data on error
- Show meaningful error message
- Allow retry
- Prevent duplicate submissions

**Unsaved Changes Warning**:
- Warn before leaving with unsaved changes
- Use React Router navigation guard
- Confirm before closing tab

---

### Phase 14: Delete and Recovery
**Status**: Foundation complete, UI needed
**Estimated Time**: 2-3 hours

**Create**: `src/app/admin/deleted/page.tsx`

**Features**:
- List all soft-deleted items
- Show deletion date and reason
- Restore action
- Permanent delete action (with additional confirmation)
- Filter by date range

**Delete Dialog**:
- Confirmation dialog
- Show item being deleted
- Option for soft delete vs permanent
- Reason input field

---

### Phase 15: Bulk Smart Import
**Priority**: MEDIUM
**Estimated Time**: 3-4 hours

**Status**: Already exists, needs improvement

**Improvements Needed**:
- Better duplicate detection (provider ID + type + year)
- Preview before import
- Edit individual items in preview
- Show import results (imported, skipped, failed, needs review)
- Retry failed items
- Progress indicator

**Duplicate Detection**:
- Provider ID
- Media Type
- Release Year
- Normalized Title

---

### Phase 16: Bulk Edit
**Priority**: MEDIUM
**Estimated Time**: 2-3 hours

**Status**: Already exists, needs improvement

**Improvements Needed**:
- Select multiple items (checkboxes)
- Bulk operations:
  - Change Watch Status
  - Add Tags
  - Remove Tags
  - Add to Collection
  - Remove from Collection
  - Mark Favorite
  - Remove Favorite
  - Assign Masterpiece Status
  - Hide Items
- Preview before applying
- Require confirmation for destructive operations
- Show per-item results

---

### Phase 17: Collections Management
**Priority**: MEDIUM
**Estimated Time**: 2-3 hours

**Create**: `src/app/admin/collections/page.tsx`

**Features**:
- List all collections
- Create new collection
- Rename collection
- Edit description
- Choose cover image
- Add items
- Remove items
- Reorder items
- Delete collection

**Preserve**: Existing collection IDs

---

### Phase 18: Favorites and Masterpieces
**Priority**: MEDIUM
**Estimated Time**: 2 hours

**Create**: 
- `src/app/admin/favorites/page.tsx`
- `src/app/admin/masterpieces/page.tsx`

**Favorites**:
- Add/Remove
- Search
- Filter
- Sort

**Masterpieces**:
- Assign/Remove
- Rank
- Edit personal notes
- Edit masterpiece score
- Sort by score

---

### Phase 19: Watch History
**Priority**: LOW
**Estimated Time**: 2 hours

**Create**: `src/app/admin/history/page.tsx`

**Features**:
- Add history entry
- Edit entry
- Remove entry
- Filter by date range
- Filter by media type
- Sort by date

**Data**: Use existing watchHistory field in MediaItem

---

### Phase 20: Music Management
**Priority**: LOW
**Estimated Time**: 2 hours

**Status**: Already exists, preserve functionality

**Preserve**:
- Existing audio player
- Secure audio access
- Vercel Blob integration

**Add**:
- Better management interface
- Bulk upload
- Edit metadata

**Do Not**:
- Break existing player
- Expose private URLs
- Stream copyrighted music without rights

---

### Phase 21: Import/Export
**Priority**: MEDIUM
**Estimated Time**: 2-3 hours

**Create**: `src/app/admin/import-export/page.tsx`

**Export**:
- Catalog JSON
- Catalog CSV
- Collections
- Favorites
- Personal Ratings
- Full backup (all data)

**Import**:
- Validate schema before import
- Preview before import
- Duplicate detection
- Conflict resolution (keep existing, overwrite, skip)
- Include backup version information

---

### Phase 22: Activity History
**Priority**: MEDIUM
**Estimated Time**: 2 hours

**Create**: `src/app/admin/activity/page.tsx`

**Features**:
- List all admin changes
- Filter by action type
- Filter by date range
- Filter by admin
- View details (previous vs new values)
- Export activity log

**Track**:
- Item Added
- Item Edited
- Item Deleted
- Rating Changed
- Artwork Replaced
- Collection Updated
- Bulk Import Completed

**Do Not Store**:
- Passwords
- Secret tokens

---

### Phase 23: Authentication and Security
**Priority**: CRITICAL
**Estimated Time**: 1-2 hours

**Status**: Already implemented, verify and improve

**Verify**:
- Server-side authentication
- Protected Admin APIs
- Secure session handling
- Session expiration
- Logout
- Authorization checks

**Improve**:
- Session refresh mechanism
- Session expiration warnings
- Rate limiting
- Add reasonable rate limits

**Do Not**:
- Use email as bearer token
- Trust client-side auth only
- Expose secrets to browser

---

### Phase 24: Settings
**Priority**: LOW
**Estimated Time**: 1-2 hours

**Create**: `src/app/admin/settings/page.tsx`

**Sections**:
- Catalog Preferences
- Metadata Provider Settings
- Artwork Preferences
- Backup and Export
- Session Management
- Application Information

**Do Not**:
- Expose API keys in editable fields
- Add dangerous reset controls without protection

---

### Phase 25: Responsive Admin Experience
**Priority**: HIGH
**Estimated Time**: 3-4 hours

**Test Viewports**:
- 320px (small mobile)
- 375px (mobile)
- 390px (mobile)
- 430px (large mobile)
- 768px (tablet)
- 1024px (laptop)
- 1366px (desktop)
- 1440px (desktop)
- 1920px (large desktop)

**Mobile Requirements**:
- Compact navigation
- Readable forms
- Full-width controls
- Accessible buttons
- No horizontal overflow
- No clipped dropdowns
- No oversized tables

**Desktop Requirements**:
- Clean sidebar
- Aligned content panels
- Professional data tables
- Consistent spacing

---

### Phase 26: Performance
**Priority**: MEDIUM
**Estimated Time**: 2-3 hours

**Optimizations**:
- Pagination instead of loading entire catalog
- Memoized filtering
- Debounced search (300ms)
- Efficient state updates
- Optimistic UI only where safe
- Cache provider responses
- Handle rate limits
- Handle API failures

---

### Phase 27: Testing
**Priority**: MEDIUM
**Estimated Time**: 4-5 hours

**Unit Tests**:
- Validation
- Duplicate detection
- Catalog resolver
- Rating updates
- Tag updates
- Collection assignment

**Integration Tests**:
- Add item
- Edit item
- Delete item
- Restore item
- Bulk import
- Bulk edit
- Authentication
- Persistence

**Browser Tests (Playwright)**:
- Desktop admin
- Mobile admin
- Navigation
- Forms
- Dialogs
- Save behavior
- Error handling

---

### Phase 28: Critical Acceptance Tests
**Priority**: CRITICAL
**Estimated Time**: 2-3 hours

**Test 1**: Edit Fight Club rating → refresh → rating persists
**Test 2**: Verify updated rating on Movies page
**Test 3**: Verify updated rating on Search page
**Test 4**: Verify updated rating on Favorites page
**Test 5**: Add new movie → refresh → movie remains
**Test 6**: Edit title and year → refresh → changes remain
**Test 7**: Delete admin-created item → verify disappears everywhere → restore → verify returns
**Test 8**: Bulk import 10 items → verify correct metadata, no duplicates
**Test 9**: Open on another device → verify saved changes appear
**Test 10**: Verify public website remains unchanged

---

### Phase 29: Deployment
**Priority**: CRITICAL
**Estimated Time**: 1-2 hours

**Steps**:
1. Run all tests
2. Verify responsive layouts
3. Verify authentication
4. Verify persistence
5. Review Git diff
6. Merge to main branch
7. Deploy to Vercel
8. Verify live admin page
9. Run critical acceptance tests on live site

---

## DESIGN SYSTEM

### Theme
- Background: Dark navy (`#0a0a0a` or `#0f172a`)
- Accent: Refined emerald (`#10b981`)
- Surfaces: Neutral (`#1a1a1a`, `#262626`)
- Borders: Subtle (`#333333`)
- Typography: Readable (Inter font)
- Spacing: Consistent (4px, 8px, 16px, 24px, 32px)

### Components
Use existing:
- shadcn/ui (if installed)
- Radix UI primitives
- Lucide React icons

### Tables
Use TanStack Table for desktop data tables

### Forms
Use React Hook Form with Zod validation

---

## BLOCKERS AND SOLUTIONS

### Blocker 1: Supabase Not Configured
**Solution**: 
- Add clear error message in UI
- Provide setup instructions
- Allow local-only mode with warning

### Blocker 2: Service Role Key Not Set
**Solution**:
- Fall back to anon key for local dev
- Document requirement for production
- Add setup guide

### Blocker 3: Tables Not Created
**Solution**:
- Run migration SQL automatically
- Add migration status check
- Provide migration button in settings

---

## ESTIMATED TOTAL TIME

- Foundation (completed): 4 hours
- Remaining implementation: 40-50 hours
- Testing: 8-10 hours
- Deployment: 2 hours

**Total**: 54-66 hours (7-8 full days of work)

---

## NEXT IMMEDIATE ACTIONS

1. **Run Database Migration**: Execute `supabase-migration-admin-v2.sql` in Supabase SQL Editor
2. **Update Media Store**: Integrate catalogResolver into mediaStore.ts
3. **Create Admin Layout**: Build sidebar navigation structure
4. **Build Media Library**: Create searchable/filterable item list
5. **Test Persistence**: Verify edits persist across refresh

---

## SUCCESS CRITERIA

The Admin V2 rebuild is complete when:

✅ I can open Admin and add any media item
✅ I can edit any media item (title, year, director, genres, tags, ratings, artwork, descriptions)
✅ I can save changes permanently
✅ I can refresh without losing changes
✅ I can see changes reflected across the entire website
✅ I can manage collections
✅ I can manage favorites
✅ I can manage masterpieces
✅ I can bulk import items
✅ I can bulk edit items
✅ I can delete and restore items safely
✅ I can export backups
✅ I can use Admin on mobile and desktop
✅ All without breaking existing public features

---

## FILES CREATED SO FAR

1. `ADMIN_V2_AUDIT.md` - Comprehensive audit report
2. `src/lib/catalogResolver.ts` - Catalog resolution foundation
3. `supabase-migration-admin-v2.sql` - Database migration script
4. `ADMIN_V2_EXECUTION_PLAN.md` - This document

---

## FILES TO CREATE (Next Session)

1. `src/app/admin/layout.tsx` - Admin layout with sidebar
2. `src/app/admin/overview/page.tsx` - Overview dashboard
3. `src/app/admin/library/page.tsx` - Media library
4. `src/app/admin/add/page.tsx` - Add new item
5. `src/app/admin/edit/[id]/page.tsx` - Edit item
6. `src/app/admin/artwork/[id]/page.tsx` - Artwork management
7. `src/lib/activityLogger.ts` - Activity logging
8. Component library files (reusable UI components)

---

## COMMIT STRATEGY

Commit frequently with descriptive messages:

```
Admin V2: [Component] [Action] [Description]

Examples:
- "Admin V2: Layout Create sidebar navigation structure"
- "Admin V2: Library Implement searchable item list"
- "Admin V2: Edit Add complete metadata editor"
- "Admin V2: CatalogResolver Integrate into mediaStore"
```

---

This execution plan provides a clear roadmap for completing the Admin V2 rebuild. The foundation is solid, and the remaining work is well-defined and achievable.
