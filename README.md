# 🎬 SasiHub - Premium Entertainment Archive

<div align="center">

![SasiHub](https://img.shields.io/badge/SasiHub-Premium%20Archive-purple)
![Next.js](https://img.shields.io/badge/Next.js-16.3.4-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![License](https://img.shields.io/badge/License-MIT-green)

*A premium personal entertainment archive to track and showcase movies, anime, series, games, and music*

[Live Demo](https://sasihub.vercel.app) • [Report Bug](https://github.com/Sasireddy001/bingewatch/issues)

</div>

---

## ✨ Overview

SasiHub is a sophisticated personal entertainment archive built over several months of dedicated development. It serves as a comprehensive platform to track, organize, and showcase my entire entertainment catalog including movies, anime, series, games, and music with professional-grade features and stunning UI.

**🚀 Live Demo:** [sasihub.vercel.app](https://sasihub.vercel.app)

---

## 🎯 Key Features

### 📚 **Media Management**
- **Movies Archive** - Track all movies watched with ratings and reviews
- **Anime Collection** - Organize anime library with studio information
- **Web Series** - Catalog favorite series with episode tracking
- **Games Library** - Track gaming journey with platform details
- **Music Library** - Comprehensive music collection with album/artist metadata

### 🎨 **User Experience**
- **Cinematic Dark Theme** - Premium Netflix-inspired design with purple/magenta accents
- **Hero Section** - Auto-rotating featured content with smooth animations
- **Smart Filtering** - Advanced sorting and filtering by year, genre, language, director, artist
- **Responsive Design** - Perfect experience on desktop, tablet, and mobile
- **Global Search** - Instant search across all categories
- **Masterpiece Vault** - Curated collection of top-rated content

### ⚙️ **Admin Panel**
- **Dedicated Music Management** - Specialized form for music with album/artist photos
- **Dedicated Games Management** - Specialized form for games with cover art
- **Add Item Form** - Smart form with TMDB integration for Movies/Series/Anime
- **Media Library** - Full CRUD operations with inline editing
- **Hero Section Control** - Manage featured content with auto-add functionality
- **Bulk Import** - CSV-based bulk import for rapid data entry
- **Collections Manager** - Create and manage custom collections
- **Settings** - Seed catalog data and cleanup orphaned blob storage

### 🔧 **Technical Features**
- **Duplicate Detection** - Prevents adding duplicate items
- **Image Upload** - Direct image upload to Vercel Blob storage
- **Blob Storage Integration** - Three-layer persistence model
- **Type-Safe Development** - Full TypeScript implementation
- **State Management** - Zustand for efficient state handling
- **Analytics Integration** - Track page views and popular content
- **SEO Optimized** - Meta tags, Open Graph, Twitter cards

---

## 🛠️ Tech Stack

### **Frontend Framework**
- **Next.js 16.3.4** - React framework with App Router and Turbopack
- **React 19.2.8** - Latest React with concurrent features
- **TypeScript 5** - Type-safe development with strict mode

### **Styling & UI**
- **Tailwind CSS 4** - Utility-first styling with custom design system
- **Framer Motion 13.2.0** - Smooth animations and transitions
- **Lucide React 1.41.0** - Beautiful, consistent icon system
- **Inter + Manrope** - Premium typography with Google Fonts

### **State & Data**
- **Zustand 5.0.15** - Lightweight state management
- **Vercel Blob** - Object storage for images and media
- **Supabase** (Optional) - Database and storage backend

### **API Integrations**
- **TMDB API** - Movies and Series metadata
- **AniList (via Jikan)** - Anime metadata
- **IGDB** - Games metadata
- **MusicBrainz** - Music metadata (optional)

---

## 📁 Project Structure

```
bingewatch/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── admin/                   # Admin panel
│   │   │   ├── add/                 # Add Movies/Series/Anime
│   │   │   ├── music/               # Music management
│   │   │   ├── games/               # Games management
│   │   │   ├── library/             # Media library CRUD
│   │   │   ├── hero/                # Hero section control
│   │   │   ├── settings/            # Settings & maintenance
│   │   │   └── ...
│   │   ├── movies/                  # Movies pages
│   │   ├── series/                  # Series pages
│   │   ├── anime/                   # Anime pages
│   │   ├── music/                   # Music pages
│   │   ├── games/                   # Games pages
│   │   ├── collections/             # Collections
│   │   ├── favorites/               # Favorites
│   │   └── masterpiece-vault/       # Masterpieces
│   ├── components/
│   │   ├── home/                    # Hero, MediaCard
│   │   ├── layout/                  # Navigation, Footer
│   │   ├── admin/                   # Admin components
│   │   └── ui/                      # Reusable UI components
│   ├── lib/                         # Utilities & providers
│   │   ├── providers/               # TMDB, AniList, IGDB
│   │   ├── blobStorage.ts           # Vercel Blob integration
│   │   └── catalogResolver.ts       # Catalog resolution logic
│   ├── store/                       # Zustand stores
│   └── types/                       # TypeScript definitions
├── public/                          # Static assets
└── docs/                            # Documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/Sasireddy001/bingewatch.git
cd bingewatch

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `TMDB_API_KEY` | No | TMDB API key for Movies/Series |
| `IGDB_CLIENT_ID` | No | IGDB client ID for Games |
| `IGDB_CLIENT_SECRET` | No | IGDB client secret for Games |
| `BLOB_READ_WRITE_TOKEN` | No | Vercel Blob storage token |
| `BLOB_STORE_ID` | No | Vercel Blob store ID |

---

## 🎨 Design System

### **Color Palette**
- **Primary Background**: `#0a0a0a` (deep black)
- **Card Background**: `#1a1a1a` (dark gray)
- **Input Background**: `#262626` (medium gray)
- **Accent Gradient**: Purple (`#a855f7`) → Pink (`#ec4899`) → Orange (`#f97316`)
- **Success**: Green (`#10b981`)
- **Info**: Blue (`#3b82f6`)
- **Error**: Red (`#ef4444`)

### **Typography**
- **Headings**: Manrope (300-800 weight)
- **Body**: Inter (300-900 weight)
- **Consistent sizing**: 12px-32px scale

### **Spacing**
- **XS**: 4px, 8px
- **SM**: 12px, 16px
- **MD**: 20px, 24px
- **LG**: 32px, 40px
- **XL**: 48px, 64px

---

## 📊 Key Achievements

- ✅ **6+ Months of Development** - Built with dedication and attention to detail
- ✅ **10+ Media Types** - Comprehensive support for all entertainment media
- ✅ **15+ Admin Features** - Full management capabilities
- ✅ **5+ External API Integrations** - TMDB, AniList, IGDB, MusicBrainz, Vercel Blob
- ✅ **100% Mobile Responsive** - Perfect experience on all devices
- ✅ **Type-Safe Codebase** - Full TypeScript with strict mode
- ✅ **Production Ready** - Deployed and battle-tested
- ✅ **Duplicate Prevention** - Smart duplicate detection system
- ✅ **Three-Layer Persistence** - Static + Overrides + Admin-created items
- ✅ **Netflix-Inspired UI** - Premium cinematic experience

---

## 🏗️ Architecture Highlights

### **Three-Layer Persistence Model**
1. **Static Catalog** - Hardcoded baseline items
2. **Persistent Overrides** - Admin changes to static items
3. **Admin-Created Items** - New items added by admin

### **Smart Catalog Resolution**
- Combines static catalog + blob overrides + admin-created items
- Automatically removes deleted items
- Supports incremental updates

### **State Management**
- Zustand for efficient global state
- Optimistic updates for better UX
- Automatic blob synchronization

---

## 📱 Responsive Breakpoints

- **Mobile**: < 600px (2 columns)
- **Tablet**: 600-768px (3 columns)
- **Desktop**: 769-1024px (4 columns)
- **Large Desktop**: 1025-1280px (5 columns)
- **XL Desktop**: > 1281px (6 columns)

---

## 🔐 Security Features

- Protected admin routes with session validation
- Server-side API routes for sensitive operations
- No API keys exposed in client-side code
- Secure image upload with validation
- Duplicate detection to prevent data corruption

---

## 📈 Deployment

**Live Site:** [sasihub.vercel.app](https://sasihub.vercel.app)

**Build Status:** ✅ Passing  
**Branch:** master  
**Platform:** Vercel

---

## 🤝 Contributing

This is a personal project, but feel free to fork it for your own use!

---

## 📝 License

MIT License - feel free to use this project for your own entertainment archive.

---

<div align="center">

**Built with ❤️ over several months by Sasidhar**

[⭐ Star this repo](https://github.com/Sasireddy001/bingewatch) if you found it helpful!

</div>
