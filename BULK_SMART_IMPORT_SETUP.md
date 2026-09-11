# Bulk Smart Import Wizard - GitHub API Setup

## Overview
The Bulk Smart Import Wizard allows you to add 10-50 items to your hardcoded showcase catalog in a single operation. It uses the GitHub API to update `src/store/mediaStore.ts` and trigger automatic Vercel deployments.

## Critical Features Implemented

### ✅ 1. Duplicate Protection
- **Detection:** Checks title + year + type before adding items
- **Behavior:** Filters out duplicates and reports them to user
- **Commit Message:** Includes count of filtered duplicates
- **Example:** "Bulk import 8 media items (2 duplicates filtered)"

### ✅ 2. Item Structure Validation
- **Pre-generation Check:** Validates item structure before generating TypeScript
- **Required Fields:** id, title, category, status, releaseYear, type
- **Type Checks:** Arrays for genres/tags/collections, numbers for ratings/runtime, boolean for isFavorite
- **Enum Validation:** Validates type (movie/anime/series/game/music) and status (watching/playing/completed/planned/dropped)
- **Behavior:** Aborts commit if validation fails, shows errors and fallback snippet

### ✅ 3. TypeScript Syntax Validation
- **Pre-commit Check:** Validates generated TypeScript syntax
- **Checks:** Unmatched quotes, braces, brackets, trailing commas
- **Fallback:** Shows error and provides manual snippet if validation fails

### ✅ 3. Rate Limiting
- **Exponential Backoff:** 1s to 5s delay between API calls
- **Strategy:** Prevents TMDB/Jikan/RAWG throttling on large imports
- **Safe for:** 10-50 item imports

### ✅ 4. Security
- **Server-side Only:** GITHUB_TOKEN never exposed to client
- **Environment Variables:** Token stored in Vercel env vars
- **No Network Exposure:** Token never sent in browser responses

### ⚠️ 5. Rollback (Partial)
- **Commit History:** Each import creates separate commit
- **Manual Rollback:** Use GitHub UI or `git revert`
- **Missing:** Automatic rollback on build failure (requires Vercel API integration)

## Required GitHub Permissions

### GitHub Personal Access Token
You need a GitHub Personal Access Token (PAT) with the following permissions:

- **repo** (Full control of private repositories)
  - `repo:status` - Access commit status
  - `repo_deployment` - Access deployment status
  - `public_repo` - Access public repositories (if your repo is public)
  - `repo:invite` - Accept repository invitations
  - `security_events` - Read and write security events

### How to Create a GitHub PAT

1. Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Name it: "SasiHub Bulk Import"
4. Select expiration: No expiration (or your preferred duration)
5. Check the **repo** scope (this includes all necessary permissions)
6. Click "Generate token"
7. **Copy the token immediately** (you won't see it again)

## Required Environment Variables

Add these to your Vercel project environment variables:

### For Vercel (Production)
1. Go to your Vercel project dashboard
2. Settings → Environment Variables
3. Add the following variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `GITHUB_TOKEN` | Your GitHub PAT | GitHub authentication token |
| `GITHUB_REPO_OWNER` | `Sasireddy001` | GitHub username/organization |
| `GITHUB_REPO_NAME` | `bingewatch` | Repository name |
| `GITHUB_BRANCH` | `master` | Branch to commit to (default: master) |

### For Local Development
Add these to your `.env.local` file:

```env
GITHUB_TOKEN=your_github_pat_here
GITHUB_REPO_OWNER=Sasireddy001
GITHUB_REPO_NAME=bingewatch
GITHUB_BRANCH=master
```

## Files Modified

When you use Bulk Smart Import, the following file is modified:

- **`src/store/mediaStore.ts`** - New items are added to the `rawShowcaseItems` array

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
- Parses existing items from `rawShowcaseItems`
- Compares title + year + type
- Filters out duplicates
- Reports filtered items to user

### 4. TypeScript Validation
- Validates generated code syntax
- Checks for unmatched quotes, braces, brackets
- Prevents invalid commits

### 5. Updated showcaseItems array is generated
- TypeScript code is generated for each item
- Includes all fields: title, description, genres, poster, banner, etc.
- Language normalization applied (en → English, ja → Japanese)

### 6. Backend updates mediaStore.ts in GitHub repository
- API fetches current `mediaStore.ts` from GitHub
- Inserts new items into `rawShowcaseItems` array
- Creates commit with message: "Bulk import X media items (Y duplicates filtered)"
- Pushes to configured branch (default: master)

### 7. Push to main/master branch
- GitHub API handles the push automatically
- No manual git commands needed

### 8. Vercel automatically deploys
- Vercel detects the new commit
- Triggers automatic deployment
- New items are live on production

## Fallback Mode

If GitHub API is not configured (missing `GITHUB_TOKEN`):

1. System generates TypeScript snippet
2. Shows modal with the code
3. Admin can copy the snippet
4. Manually paste into `src/store/mediaStore.ts`
5. Commit and push manually

## Duplicate Prevention

**Detection Logic:**
- Compares: title (case-insensitive) + year + type
- Example: "Fight Club" (1999, movie) = duplicate
- Example: "Fight Club" (1999, anime) = NOT duplicate

**Behavior:**
- Duplicates are filtered out before commit
- User is notified of filtered items
- Commit message includes duplicate count

## Rollback Safety

**Current Implementation:**
- Each import creates a separate commit
- GitHub maintains full commit history
- Manual rollback via GitHub UI or `git revert`

**Missing (Future Enhancement):**
- Automatic rollback on build failure
- Vercel deployment status monitoring
- Auto-revert if deployment fails

## Deployment Status

After successful import, you'll see:
- Items added count
- Duplicates filtered count
- List of filtered duplicates
- Commit SHA
- Deployment URL to GitHub commit
- Alert: "Vercel will deploy automatically"

Check Vercel dashboard for deployment status.

## Troubleshooting

### Error: "GitHub not configured"
- Add `GITHUB_TOKEN` to environment variables
- Restart the development server

### Error: "Failed to fetch file from GitHub"
- Check `GITHUB_REPO_OWNER` and `GITHUB_REPO_NAME`
- Verify repository exists and is accessible
- Check token has `repo` permissions

### Error: "Failed to update file in GitHub"
- Branch might be protected
- Check if you have write access to the branch
- Verify token hasn't expired

### Error: "All items are duplicates"
- Review the duplicate list
- Check if items already exist in catalog
- Adjust year or type if needed

### Error: "Generated TypeScript has syntax errors"
- Review the error details
- Use fallback mode to manually review code
- Report bug if syntax validation is incorrect

### Vercel not deploying
- Check Vercel GitHub integration is enabled
- Verify branch is connected to Vercel
- Check Vercel deployment logs

### API Rate Limiting
- System uses exponential backoff (1s to 5s)
- For 50+ items, consider splitting into smaller batches
- Check API key quotas if issues persist

## Security Notes

- ✅ Never commit `GITHUB_TOKEN` to git
- ✅ Use environment variables only
- ✅ Rotate tokens periodically
- ✅ Token is server-side only (never exposed to browser)
- ⚠️ `repo` scope is required (broad but necessary for file updates)

## Recommended Usage

**Use GitHub Import for:**
- Curated archive entries (Fight Club, Interstellar, Dark, etc.)
- Items you consider permanent
- 2-5 items per month (reasonable for this workflow)

**Future Supabase (Optional):**
- Watch history
- Favorites
- Ratings
- Progress tracking
- Reviews

## Known Limitations

1. **No Automatic Rollback:** If build fails, commit stays pushed. Manual rollback required.
2. **No Vercel Status Monitoring:** Doesn't check if deployment succeeded.
3. **Manual Retry:** API failures don't auto-retry (though exponential backoff helps).
4. **Branch Protection:** If branch is protected with required checks, may fail.

## Future Enhancements

- Vercel API integration for deployment monitoring
- Automatic rollback on build failure
- Retry logic with exponential backoff for API failures
- Preview commit before pushing
- Branch protection support
