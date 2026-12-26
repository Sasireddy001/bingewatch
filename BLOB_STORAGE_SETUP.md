# Vercel Blob Storage Setup Guide

## Overview

This document provides instructions for setting up Vercel Blob storage for the SasiHub Admin V2 implementation. The application now uses Vercel Blob instead of Supabase for persistent data storage.

## Prerequisites

- Vercel account with access to the project
- Vercel Blob storage enabled for the project

## Environment Variables

Configure these environment variables in your Vercel project settings:

### Required Variables

```
BLOB_STORE_ID=store_HVXWO6PyufZ3QiZP
BLOB_READ_WRITE_TOKEN=your_new_rotated_token_here
```

### Important Security Note

⚠️ **DO NOT REUSE THE EXPOSED TOKEN**

The previous BLOB_READ_WRITE_TOKEN was exposed. You must rotate it and use the new token.

To rotate your token:
1. Go to Vercel project settings
2. Navigate to Storage → Blob
3. Generate a new read-write token
4. Update the environment variable
5. Delete the old token

### Optional Variables

```
ADMIN_PASSWORD=your_admin_password
ADMIN_EMAIL=sasidharmopuru@gmail.com
```

## Storage Structure

The application uses the following storage prefixes in Vercel Blob:

```
catalog/items/          # Admin-created items
catalog/overrides/       # Overrides for static catalog items
catalog/deletions/      # Soft-deleted items
collections/              # Collection records
admin/sessions/          # Session tokens
admin/activity/          # Activity log
admin/backups/           # Backup files
```

## Storage Operations

### Item Storage

**Create Item**: `catalog/items/{id}.json`
```json
{
  "id": "movie-1234567890",
  "title": "Example Movie",
  "type": "movie",
  ...
}
```

**Override Static Item**: `catalog/overrides/{id}.json`
```json
{
  "id": "showcase-1",
  "overrides": {
    "personalRating": 9.8,
    "personalReview": "Updated review"
  },
  "updatedAt": "2026-01-15T10:30:00.000Z"
}
```

**Soft Delete**: `catalog/deletions/{id}.json`
```json
{
  "id": "movie-1234567890",
  "originalData": { ... },
  "deletedAt": "2026-01-15T10:30:00.000Z",
  "deletedBy": "admin@example.com",
  "deletionReason": "No longer needed"
}
```

### Collection Storage

**Collection**: `collections/{id}.json`
```json
{
  "id": "masterpieces",
  "name": "Masterpieces",
  "description": "Top-rated content",
  "color": "#8b5cf6",
  "icon": "⭐",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

### Session Storage

**Session**: `admin/sessions/{token}.json`
```json
{
  "token": "abc123...",
  "email": "admin@example.com",
  "createdAt": 1642245600000,
  "expiresAt": 1642249200000
}
```

### Activity Log

**Activity Entry**: `admin/activity/{id}.json`
```json
{
  "id": "1234567890-abc",
  "action": "item_edited",
  "itemId": "movie-1234567890",
  "itemType": "movie",
  "changedFields": ["personalRating"],
  "previousValues": { "personalRating": 9.4 },
  "newValues": { "personalRating": 9.8 },
  "performedBy": "admin@example.com",
  "performedAt": "2026-01-15T10:30:00.000Z"
}
```

## Concurrency Considerations

Vercel Blob is not a transactional database. To handle concurrent edits:

1. **Last-Write-Wins**: The most recent save wins
2. **Versioning**: Each operation updates the `updatedAt` timestamp
3. **Optimistic UI**: UI updates immediately, with rollback on error
4. **Activity Log**: All changes are logged for audit trail

## Backup Strategy

The application supports automatic backups:

1. **Manual Backup**: Admin panel → Import/Export → Export JSON
2. **Automatic Backups**: Stored in `admin/backups/` prefix
3. **Versioned Backups**: Each backup has a timestamp in the filename

To restore from backup:
1. Download the backup JSON file
2. Use the Import feature in Admin panel
3. The import will validate and restore data

## Data Integrity

### Validation Rules

- All items must have a unique `id`
- Static catalog items cannot be permanently deleted (only soft delete)
- Overrides are only applied to static catalog items
- Admin-created items can be permanently deleted

### Error Handling

- If Blob storage is not configured, the app falls back to static catalog only
- Failed writes show error messages to the user
- Activity logging failures don't block operations
- Session validation fails return 403 Forbidden

## Performance

### Optimization Strategies

1. **Lazy Loading**: Items are loaded on-demand from Blob
2. **Caching**: Browser caching for public Blob URLs
3. **Pagination**: Large catalogs should be paginated
4. **Index**: For now, we list all blobs (suitable for personal archive)

### Scaling Considerations

For a personal archive (hundreds to thousands of items):
- Current approach is sufficient
- If catalog grows to tens of thousands, consider:
  - Implementing a manifest/index file
  - Adding pagination to list operations
  - Using edge caching for frequently accessed items

## Security

### Access Control

- All write operations require authentication
- Session tokens are validated server-side
- Private data should use appropriate access levels
- Never expose BLOB_READ_WRITE_TOKEN to client-side code

### Public vs Private Access

Currently, all Blob objects are set to `access: 'public'` for simplicity. For production:

1. **Catalog Items**: Can be public (read-only for public site)
2. **Admin Data**: Should use `access: 'private'` or use signed URLs
3. **Sessions**: Should be private
4. **Activity Log**: Should be private

To implement private access, update the `put` calls in `blobStorage.ts` to use `access: 'private'` and use signed URLs for access.

## Migration from Supabase

If you were previously using Supabase:

1. **Export Data**: Use the Supabase export feature
2. **Import to Blob**: Use the Admin panel Import/Export feature
3. **Update Environment Variables**: Remove Supabase variables, add Blob variables
4. **Test**: Verify all CRUD operations work correctly

## Troubleshooting

### Blob Not Configured

**Error**: "Vercel Blob not configured"
**Solution**: Ensure `BLOB_STORE_ID` and `BLOB_READ_WRITE_TOKEN` are set in Vercel environment variables

### Write Failures

**Error**: "Failed to store item"
**Solution**: 
- Check token is valid
- Verify token has read-write permissions
- Check Vercel Blob service status

### Read Failures

**Error**: "Failed to fetch item"
**Solution**:
- Check item exists in Blob storage
- Verify public access is enabled
- Check network connectivity

### Session Issues

**Error**: "Session management not configured"
**Solution**:
- Ensure Blob storage is configured
- Check session tokens are being stored correctly
- Verify token hasn't expired (1 hour default)

## Verification

After setup, verify the following:

1. ✅ Can add a new item
2. ✅ Can edit an existing item
3. ✅ Can delete an item
4. ✅ Changes persist after refresh
5. ✅ Activity log shows changes
6. ✅ Collections can be created/edited
7. ✅ Backup can be created and restored
8. ✅ Session authentication works

## Next Steps

1. Configure environment variables in Vercel
2. Deploy the application
3. Test all Admin V2 features
4. Verify data persistence
5. Set up regular backups
