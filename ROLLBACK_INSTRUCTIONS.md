# Safe Rollback Instructions

## IMPORTANT: Do NOT Use Force-Push

Force-pushing (`git push --force`) is dangerous because:
- It rewrites commit history
- It can cause data loss for other collaborators
- It makes debugging difficult
- It's irreversible

## SAFE ROLLBACK METHODS

### Option 1: Git Revert (Recommended)

Use `git revert` to create a new commit that undoes changes while preserving history.

```bash
# Revert the last commit
git revert HEAD

# Revert multiple commits (from oldest to newest)
git revert <commit-hash-1> <commit-hash-2> <commit-hash-3>

# Revert a range of commits
git revert <oldest-commit>^..<newest-commit>

# Push the revert
git push origin admin-v2-complete-rebuild
```

**Example**: To revert the Admin V2 migration commits:

```bash
# List commits to find the range
git log --oneline

# Revert from the migration commit to the latest
git revert d15df32..HEAD

# Push
git push origin admin-v2-complete-rebuild
```

### Option 2: Switch to Previous Stable Branch

If you have a stable branch (e.g., `master` or `main`), switch to it:

```bash
# Checkout the stable branch
git checkout master

# Push to trigger deployment
git push origin master
```

### Option 3: Create a Rollback Branch

Create a new branch from a known good commit:

```bash
# Find a known good commit
git log --oneline

# Create a rollback branch from the good commit
git checkout -b rollback-<timestamp> <good-commit-hash>

# Push the rollback branch
git push origin rollback-<timestamp>

# Update Vercel to deploy from this branch
```

### Option 4: Tag and Rollback

Create a tag for the known good state:

```bash
# Tag the current good state
git tag -a v1.0-stable -m "Stable release before Admin V2"

# Push the tag
git push origin v1.0-stable

# If needed, rollback by checking out the tag
git checkout v1.0-stable
```

## VERCEL-SPECIFIC ROLLBACK

### Option 1: Use Vercel Dashboard

1. Go to Vercel dashboard
2. Select the project
3. Navigate to Deployments
4. Find a previous successful deployment
5. Click "Promote to Production" or "Redeploy"

### Option 2: Use Vercel CLI

```bash
# List deployments
vercel list

# Rollback to a specific deployment
vercel rollback <deployment-url>
```

### Option 3: Environment Variable Rollback

If the issue is with environment variables:

1. Go to Vercel project settings
2. Navigate to Environment Variables
3. Revert variable changes
4. Redeploy

## ROLLBACK SCENARIOS

### Scenario 1: Build Fails

```bash
# Identify the failing commit
git log --oneline

# Revert the failing commit
git revert <failing-commit-hash>

# Push
git push origin admin-v2-complete-rebuild
```

### Scenario 2: Runtime Errors

```bash
# Find the last known good deployment
vercel list

# Rollback using Vercel CLI
vercel rollback <deployment-url>
```

### Scenario 3: Security Issue

```bash
# Immediately revert to previous stable commit
git revert HEAD

# Push
git push origin admin-v2-complete-rebuild

# Update Vercel to deploy
```

### Scenario 4: Data Corruption

```bash
# Stop all writes immediately
# Restore from backup using Import/Export feature

# If code changes caused the issue:
git revert <commit-that-caused-corruption>
git push origin admin-v2-complete-rebuild
```

## POST-ROLLBACK VERIFICATION

After rolling back:

1. **Verify Build**
   ```bash
   npm run build
   ```

2. **Verify Deployment**
   - Check Vercel dashboard
   - Visit the live site
   - Test critical features

3. **Verify Data Integrity**
   - Check catalog data
   - Check collections
   - Check user sessions

4. **Document the Incident**
   - What went wrong
   - When it happened
   - What was rolled back
   - How to prevent recurrence

## EMERGENCY ROLLBACK (Last Resort)

If you absolutely must use force-push (NOT RECOMMENDED):

```bash
# WARNING: This is dangerous!
# Only use if no other options work

# Reset to a known good commit
git reset --hard <good-commit-hash>

# Force-push (DANGEROUS)
git push origin admin-v2-complete-rebuild --force
```

**Before using force-push**:
- Ensure no one else is working on the branch
- Notify all team members
- Have a backup of the current state
- Understand the risks

## RECOVERY AFTER ROLLBACK

After rolling back:

1. **Fix the Issue**
   - Debug the problem
   - Write tests to prevent regression
   - Document the fix

2. **Re-apply Changes**
   - Make changes incrementally
   - Test each change
   - Commit frequently

3. **Deploy Carefully**
   - Use feature flags
   - Deploy to preview environment first
   - Monitor closely after deployment

## CONTACT

If you need assistance with rollback:
- Vercel Support: https://vercel.com/support
- GitHub Issues: https://github.com/Sasireddy001/bingewatch/issues

## BEST PRACTICES

1. **Always use `git revert` instead of force-push**
2. **Tag releases before major changes**
3. **Keep a stable branch (master/main)**
4. **Test thoroughly before deployment**
5. **Monitor after deployment**
6. **Have rollback plan ready before deployment**
7. **Document rollback procedures**
8. **Communicate with team before rollback**
