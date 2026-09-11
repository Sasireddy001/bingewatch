# Bulk Smart Import Wizard - GitHub API Setup

## Overview
The Bulk Smart Import Wizard allows you to add 10-50 items to your hardcoded showcase catalog in a single operation. It uses the GitHub API to update `src/store/mediaStore.ts` and trigger automatic Vercel deployments.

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
- Fetches metadata from APIs (TMDB, Jikan, RAWG)
- Falls back to manual entries if APIs fail
- Applies intelligence layer (auto-tags, auto-categorize, auto-collections)

### 3. Updated showcaseItems array is generated
- TypeScript code is generated for each item
- Includes all fields: title, description, genres, poster, banner, etc.
- Language normalization applied (en → English, ja → Japanese)

### 4. Backend updates mediaStore.ts in GitHub repository
- API fetches current `mediaStore.ts` from GitHub
- Inserts new items into `rawShowcaseItems` array
- Creates commit with message: "Bulk import X media items"
- Pushes to configured branch (default: master)

### 5. Commit message
Format: `Bulk import X media items via Smart Import Wizard`

### 6. Push to main/master branch
- GitHub API handles the push automatically
- No manual git commands needed

### 7. Vercel automatically deploys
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

The system generates unique IDs using:
- `showcase-${timestamp}-${index}`
- This prevents ID collisions
- Each import gets unique IDs

## Rollback Safety

- Each import creates a separate commit
- GitHub maintains full commit history
- You can rollback to any previous commit
- Use `git revert` or GitHub UI to rollback

## Deployment Status

After successful import, you'll see:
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

### Vercel not deploying
- Check Vercel GitHub integration is enabled
- Verify branch is connected to Vercel
- Check Vercel deployment logs

## Security Notes

- Never commit `GITHUB_TOKEN` to git
- Use environment variables only
- Rotate tokens periodically
- Use least-privilege principle (though `repo` scope is required for this feature)
