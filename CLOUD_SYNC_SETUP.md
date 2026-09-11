# Cloud Sync Setup Guide

This guide will help you set up cloud sync for SasiHub so your data syncs across all devices.

## Prerequisites

You need a Supabase account. If you don't have one:
1. Go to https://supabase.com
2. Sign up for a free account
3. Create a new project

## Step 1: Get Supabase Credentials

1. Go to your Supabase project dashboard
2. Click on **Settings** → **API**
3. Copy the following:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **anon public key** (e.g., `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

## Step 2: Set Up Database Tables

1. Go to your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the SQL from `supabase/setup_database.sql` in this repository
5. Paste it into the SQL Editor
6. Click **Run** to execute the SQL

This will create:
- `media_items` table (stores all your movies, anime, series, games, music)
- `collections` table (stores your custom collections)
- `user_data` table (for future user preferences)
- Row Level Security policies to allow read/write access

## Step 3: Configure Environment Variables

### For Local Development:

1. Create or edit `.env.local` in your project root
2. Add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### For Vercel Deployment:

1. Go to your Vercel project dashboard
2. Click on **Settings** → **Environment Variables**
3. Add the following variables:
   - `NEXT_PUBLIC_SUPABASE_URL` = your project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your anon key

## Step 4: Sync Your Data

### Initial Sync (First Device):

1. Open SasiHub on your first device
2. Go to the **Admin** panel
3. Click **"Sync to Cloud"** button
4. This will upload all your existing data to Supabase

### Sync on Other Devices:

1. Open SasiHub on another device
2. Go to the **Admin** panel
3. Click **"Sync from Cloud"** button
4. This will download all data from Supabase

## How It Works

- **Sync to Cloud**: Uploads your local data (movies, collections, etc.) to Supabase
- **Sync from Cloud**: Downloads data from Supabase and replaces your local data
- Data is stored in Supabase PostgreSQL database
- All devices with the same Supabase credentials will share the same data

## Important Notes

⚠️ **Sync from Cloud will replace your local data** - Make sure to sync to cloud first if you have important local data.

⚠️ **No automatic sync yet** - Currently, you need to manually click the sync buttons. Automatic sync will be added in a future update.

⚠️ **Conflict resolution** - If multiple devices sync at the same time, the last sync wins. We'll add better conflict resolution in the future.

## Troubleshooting

### "Supabase not configured" error

- Check that your environment variables are set correctly
- Restart your development server after adding environment variables
- Verify the Supabase URL and anon key are correct

### Sync fails with error

- Check your Supabase project is active (not paused)
- Verify the database tables were created successfully
- Check the browser console for detailed error messages

### Data not appearing on other devices

- Make sure both devices are using the same Supabase project credentials
- Click "Sync from Cloud" on the device that's missing data
- Check that the sync completed successfully (look for success message)

## Security

- The Supabase anon key is safe to use in client-side code
- Row Level Security (RLS) policies are set to allow all access for now
- For production use, you may want to implement user authentication
- See Supabase documentation for more on authentication: https://supabase.com/docs/guides/auth

## Next Steps

After setting up cloud sync:

1. Test sync between your devices
2. Make it a habit to sync after adding new content
3. Consider enabling automatic sync in the future (feature coming soon)
4. Implement user authentication if you want multiple users with separate data
