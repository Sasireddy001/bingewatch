# The Archive of Sasidhar

A premium personal entertainment archive website to track and showcase every movie, anime, web series, and game you've explored.

## Features

- 🎬 **Movies Archive** - Track all movies you've watched
- 🎌 **Anime Collection** - Organize your anime library
- 📺 **Web Series** - Catalog your favorite series
- 🎮 **Games Library** - Track your gaming journey
- ⭐ **Personal Ratings** - Rate and review everything
- ❤️ **Favorites** - Mark your absolute favorites
- 📊 **Statistics Dashboard** - View your consumption patterns
- 🔍 **Global Search** - Search across all categories
- 🎨 **Premium Design** - Netflix + Letterboxd inspired aesthetics
- ✨ **Smart Import Wizard** - Auto-fetch data from TMDB, Jikan, and RAWG APIs
- 📁 **Collections** - Organize items into custom collections
- 🏷️ **Custom Tags** - Add flexible tags to any item
- 📥 **CSV Import/Export** - Bulk data management
- 💾 **JSON Backup/Restore** - Complete archive backups
- 🔄 **Bulk Operations** - Add or edit multiple items at once
- 🔎 **Advanced Filters** - Multi-criteria filtering
- 📜 **Watch History** - Timeline of your consumption

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Zustand** - State management
- **Framer Motion** - Smooth animations
- **Lucide React** - Beautiful icons

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd the-archive-of-sasidhar
```

2. Install dependencies
```bash
npm install
```

3. Set up API keys (optional, for Smart Import Wizard)
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:
- TMDB API key (for Movies and Series): Get from https://www.themoviedb.org/settings/api
- RAWG API key (for Games): Get from https://rawg.io/applist
- Jikan API (for Anime): No API key required

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
the-archive-of-sasidhar/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # Reusable components
│   ├── lib/              # Utility functions
│   ├── store/            # Zustand state management
│   └── types/            # TypeScript types
├── public/               # Static assets
├── supabase/            # Database schema
└── package.json
```

## Pages

- **Home** - Overview with statistics and recent items
- **Movies** - All movies in your archive
- **Anime** - All anime in your archive
- **Series** - All web series in your archive
- **Games** - All games in your archive
- **Favorites** - Your favorite items
- **Currently Watching** - Items in progress
- **Statistics** - Detailed consumption statistics
- **Search** - Global search across all categories
- **Admin** - Add new items to your archive

## Admin Features

1. Click "Add Item" in the Admin Dashboard
2. Select type (Movie, Anime, Series, or Game)
3. Fill in the details:
   - Title
   - Description
   - Category
   - Genres
   - Release Year
   - Status
   - Personal Rating
   - Personal Review
   - Poster URL
   - Banner URL
4. Mark as favorite if desired
5. Click "Add to Archive"

## Status System

- **Watching** - Currently watching (movies/series)
- **Playing** - Currently playing (games)
- **Completed** - Finished
- **Planned** - Plan to watch/play
- **Dropped** - Stopped watching/playing

## Recommendations

- Hidden Gem
- Must Watch
- Must Play
- Masterpiece
- Recommended By Me

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Deploy

### Environment Variables

**Optional (for Smart Import Wizard):**
- `NEXT_PUBLIC_TMDB_API_KEY` - TMDB API key for Movies and Series
- `NEXT_PUBLIC_RAWG_API_KEY` - RAWG API key for Games

**Note:** The app works without API keys, but Smart Import Wizard requires them for automatic data fetching.

## Future Enhancements

- [ ] Supabase integration for cloud storage
- [ ] Import watchlists from other platforms
- [ ] Public share links
- [ ] Social sharing features

## License

MIT

---

Built with ❤️ for Sasidhar
