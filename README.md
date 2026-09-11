# SasiHub

A premium personal entertainment archive website to track and showcase movies, anime, series, games, and music.

## Features

- **Movies Archive** - Track all movies you've watched
- **Anime Collection** - Organize your anime library
- **Web Series** - Catalog your favorite series
- **Games Library** - Track your gaming journey
- **Music Library** - Track your music collection with metadata
- **Personal Ratings** - Rate and review everything
- **Favorites** - Mark your absolute favorites
- **Masterpieces** - Curate your top-rated content
- **Collections** - Organize items into custom collections
- **Global Search** - Search across all categories
- **Premium Design** - Cinematic dark theme with purple/magenta accents
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Admin Panel** - Add and edit media items
- **Analytics** - Track page views and popular content

## Tech Stack

- **Next.js 16.3.4** - React framework with App Router
- **React 19.2.8** - UI library
- **TypeScript 5** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Zustand 5.0.15** - State management
- **Framer Motion 13.2.0** - Smooth animations
- **Lucide React 1.41.0** - Beautiful icons
- **Supabase** - Database and storage (optional)
- **Vercel Blob** - Object storage (optional)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1. Clone the repository
```bash
git clone https://github.com/Sasireddy001/bingewatch.git
cd the-archive-of-sasidhar
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables (optional)
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your API keys:
- `TMDB_API_KEY` - TMDB API key for Movies and Series (get from https://www.themoviedb.org/settings/api)
- `IGDB_CLIENT_ID` - IGDB client ID for Games (get from https://dev.twitch.tv/console)
- `IGDB_CLIENT_SECRET` - IGDB client secret for Games
- `BLOB_READ_WRITE_TOKEN` - Vercel Blob storage token (optional, for music uploads)
- `BLOB_STORE_ID` - Vercel Blob store ID (optional)

4. Run the development server
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
the-archive-of-sasidhar/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── admin/             # Admin panel
│   │   ├── api/               # API routes
│   │   ├── anime/             # Anime pages
│   │   ├── collections/       # Collection pages
│   │   ├── favorites/         # Favorites page
│   │   ├── games/             # Games pages
│   │   ├── masterpiece-vault/ # Masterpieces page
│   │   ├── movies/            # Movies pages
│   │   ├── music/             # Music pages
│   │   ├── search/            # Search page
│   │   ├── series/            # Series pages
│   │   ├── statistics/        # Statistics page
│   │   ├── timeline/          # Watch history timeline
│   │   ├── watching/          # Currently watching page
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── admin/             # Admin components
│   │   ├── analytics/         # Analytics components
│   │   ├── home/              # Home page components
│   │   ├── layout/            # Layout components (Navigation, Footer)
│   │   ├── media/             # Media detail components
│   │   ├── music/             # Music-specific components
│   │   ├── player/            # Audio player
│   │   └── ui/                # Reusable UI components
│   ├── contexts/              # React contexts (Auth, Analytics)
│   ├── lib/
│   │   ├── providers/         # External API providers (TMDB, AniList, IGDB)
│   │   ├── artworkValidation.ts
│   │   ├── categoryEngine.ts
│   │   ├── collectionEngine.ts
│   │   ├── jikan.ts
│   │   ├── languageUtils.ts
│   │   ├── masterpieceDetector.ts
│   │   ├── rawg.ts
│   │   ├── recommendationEngine.ts
│   │   ├── slug.ts
│   │   ├── supabaseStorage.ts
│   │   ├── tagGenerator.ts
│   │   ├── tmdb.ts
│   │   ├── utils.ts
│   │   ├── vercelBlobStorage.ts
│   │   └── design-system.css
│   ├── store/                 # Zustand stores
│   │   ├── audioPlayerStore.ts
│   │   └── mediaStore.ts
│   └── types/
│       └── media.ts          # TypeScript type definitions
├── public/                    # Static assets
├── .env.example              # Environment variables template
├── .env.local.example        # Local environment variables template
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Home page with hero and featured content |
| `/movies` | Movie catalog |
| `/movies/[id]` | Movie detail page |
| `/anime` | Anime catalog |
| `/anime/[id]` | Anime detail page |
| `/series` | Series catalog |
| `/series/[id]` | Series detail page |
| `/games` | Games catalog |
| `/games/[id]` | Game detail page |
| `/music` | Music catalog |
| `/music/[id]` | Music detail page |
| `/music/artists/[slug]` | Artist page |
| `/collections` | Collections overview |
| `/collections/[id]` | Collection detail page |
| `/favorites` | Favorites page |
| `/masterpiece-vault` | Masterpieces (top-rated content) |
| `/search` | Global search |
| `/admin` | Admin panel for media management |
| `/statistics` | Analytics and statistics |
| `/timeline` | Watch history timeline |
| `/watching` | Currently watching/playing |

## Provider Integrations

### TMDB (The Movie Database)
- **Purpose**: Fetches movie and series metadata, posters, and backdrops
- **Authentication**: Requires `TMDB_API_KEY`
- **Usage**: Used for Movies and Series data fetching

### AniList (via Jikan API)
- **Purpose**: Fetches anime metadata
- **Authentication**: No API key required
- **Usage**: Used for Anime data fetching

### IGDB (Internet Game Database)
- **Purpose**: Fetches game metadata
- **Authentication**: Requires `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`
- **Usage**: Used for Games data fetching

### Supabase (Optional)
- **Purpose**: Database and storage backend
- **Authentication**: Requires Supabase credentials
- **Usage**: Optional cloud storage for music and data persistence

### Vercel Blob (Optional)
- **Purpose**: Object storage for music files
- **Authentication**: Requires `BLOB_READ_WRITE_TOKEN` and `BLOB_STORE_ID`
- **Usage**: Optional storage for music uploads

## Media Model

Each media item contains:

- **Basic Info**: Title, description, type (movie/anime/series/game/music), category, genres
- **Images**: Poster (vertical artwork), Banner/Backdrop (landscape artwork)
- **Metadata**: Release year, status, language, runtime, studio, network
- **Personal Data**: Personal rating, personal review, why it mattered, isFavorite
- **Organization**: Collections, tags, watch history
- **Provider Data**: External IDs (TMDB, AniList, IGDB), provider metadata

## Image System

- **Poster**: Vertical artwork used for cards and detail page covers
- **Banner/Backdrop**: Landscape artwork used for hero sections and detail page backgrounds
- **Sources**: TMDB, AniList, IGDB, or custom URLs
- **Validation**: Artwork validation layer ensures correct images are used

## Admin Panel

The admin panel allows you to:

- Add new media items manually
- Edit existing media items
- Manage collections
- Bulk add/edit items
- Import data from providers (TMDB, AniList, IGDB)
- Upload music files (if Vercel Blob is configured)
- Backup and restore data

## Authentication

Admin functionality is protected. Authentication is handled via the AuthContext. Configure your admin credentials in the environment variables or auth configuration.

## Development

### Adding Media

1. Navigate to `/admin`
2. Click "Add Media" or "Edit Media"
3. Fill in the required fields
4. Optionally fetch data from providers using the Smart Import Wizard
5. Save the item

### Working with Providers

Provider logic is isolated in `src/lib/providers/`. Each provider has its own module:
- `tmdb.ts` - TMDB integration
- `anilist.ts` - AniList integration
- `igdb.ts` - IGDB integration

### Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `TMDB_API_KEY` | No | TMDB API key for Movies and Series |
| `IGDB_CLIENT_ID` | No | IGDB client ID for Games |
| `IGDB_CLIENT_SECRET` | No | IGDB client secret for Games |
| `BLOB_READ_WRITE_TOKEN` | No | Vercel Blob storage token |
| `BLOB_STORE_ID` | No | Vercel Blob store ID |

## Deployment

### Vercel Deployment

The application is deployed on Vercel: https://bingewatch-sasihub.vercel.app/

To deploy your own version:

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Configure environment variables
5. Deploy

### Build Commands

```bash
npm run build    # Build for production
npm run start    # Start production server
npm run dev      # Start development server
npm run lint     # Run ESLint
```

## Security

- Never commit `.env` or `.env.local` files
- Never expose API keys in client-side code
- Use server-side API routes for sensitive operations
- Keep admin functionality protected
- Review external provider credentials regularly

## Known Limitations

- Music playback is metadata/reference based (does not stream commercial music)
- Provider integrations require API keys to function
- Some features require optional Supabase/Vercel Blob configuration

## Project Status

Status: Active personal project

## License

MIT

---

Built with ❤️ for Sasidhar
