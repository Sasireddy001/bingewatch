# Token Security and Rotation Guide

## CRITICAL SECURITY NOTICE

The previous BLOB_READ_WRITE_TOKEN was exposed. This document provides the token rotation process.

## TOKEN ROTATION PROCESS

### Step 1: Generate New Token in Vercel

1. Go to Vercel dashboard: https://vercel.com/dashboard
2. Select the `bingewatch` project
3. Navigate to Storage → Blob
4. Click on "Generate Token" or "Rotate Token"
5. Copy the new token

### Step 2: Update Environment Variables

In Vercel project settings:

1. Navigate to Settings → Environment Variables
2. Find `BLOB_READ_WRITE_TOKEN`
3. Update with the new token
4. Click Save

### Step 3: Revoke Old Token

1. In Vercel Blob settings
2. Find the old token in the tokens list
3. Click "Revoke" or "Delete"
4. Confirm revocation

### Step 4: Verify New Token

The new token should be:
- Generated after the exposure date
- Not match the exposed token pattern
- Have appropriate permissions (read-write)

## TOKEN SECURITY VERIFICATION

### Never Hardcode Credentials

❌ WRONG:
```typescript
const token = 'vercel_blob_rw_HVXWO6PyufZ3QiZP_oYxCxVkAlsmHhFqWO1w8IM3tS0HKRV';
```

✅ CORRECT:
```typescript
const token = process.env.BLOB_READ_WRITE_TOKEN;
```

### Never Return Secrets in API Responses

❌ WRONG:
```typescript
return NextResponse.json({ 
  success: true,
  token: process.env.BLOB_READ_WRITE_TOKEN 
});
```

✅ CORRECT:
```typescript
return NextResponse.json({ success: true });
```

### Never Log Secret Values

❌ WRONG:
```typescript
console.log('Token:', process.env.BLOB_READ_WRITE_TOKEN);
```

✅ CORRECT:
```typescript
console.log('Token configured:', !!process.env.BLOB_READ_WRITE_TOKEN);
```

## CURRENT TOKEN STATUS

### Exposed Token (DO NOT USE)
```
vercel_blob_rw_HVXWO6PyufZ3QiZP_oYxCxVkAlsmHhFqWO1w8IM3tS0HKRV
```

**Status**: EXPOSED - MUST BE REVOKED

### Required Action
Generate a new token and update environment variables before deployment.

## ENVIRONMENT VARIABLE SECURITY

### Required Variables
```bash
BLOB_STORE_ID=store_HVXWO6PyufZ3QiZP
BLOB_READ_WRITE_TOKEN=<YOUR_NEW_ROTATED_TOKEN>
```

### Optional Variables
```bash
ADMIN_PASSWORD=<your_admin_password>
ADMIN_EMAIL=<your_admin_email>
TMDB_API_KEY=<your_tmdb_api_key>
IGDB_CLIENT_ID=<your_igdb_client_id>
IGDB_CLIENT_SECRET=<your_igdb_client_secret>
```

## VERIFICATION CHECKLIST

Before deploying, verify:

- [ ] New BLOB_READ_WRITE_TOKEN generated
- [ ] Old token revoked in Vercel
- [ ] Environment variables updated in Vercel
- [ ] No hardcoded tokens in code
- [ ] No tokens returned in API responses
- [ ] No tokens logged in console
- [ ] Build passes with new environment variables

## SECURITY BEST PRACTICES

1. **Rotate tokens regularly**: Every 90 days or after exposure
2. **Use principle of least privilege**: Only grant necessary permissions
3. **Monitor usage**: Check Vercel Blob usage logs
4. **Audit access**: Review who has access to tokens
5. **Secure storage**: Use environment variables, never commit secrets

## INCIDENT RESPONSE

If a token is exposed:

1. **Immediately**: Revoke the exposed token
2. **Generate**: Create a new token
3. **Update**: Update all environment variables
4. **Deploy**: Redeploy with new token
5. **Audit**: Review access logs for unauthorized usage
6. **Document**: Record the incident and resolution

## CONTACT

If you suspect unauthorized access to your Vercel account or Blob storage:

1. Contact Vercel support immediately
2. Review Vercel account activity logs
3. Change Vercel account password
4. Enable two-factor authentication
5. Review all connected services
