const fs = require('fs');
const path = require('path');
const https = require('https');

// TMDB API Configuration
const TMDB_API_KEY = process.argv[2] || process.env.TMDB_API_KEY || 'YOUR_TMDB_API_KEY_HERE';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/original';

// Disable SSL verification (for development only)
process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';

// Items to fetch
const series = [
  'Dexter', 'Mentalist', 'Scam 1992', 'Shameless', 'Spartacus',
  'Cruel intentions', 'Lucifer', 'Peaky Blinders', 'Suits', 'Wednesday',
  'The summer I turned pretty', 'Legacies', 'Originals', 'Vampire Dairies',
  'Mirzapur', 'Daredevil', 'Superman & Lois', 'Gowtham', 'Flash', 'Hacks',
  'House of the Dragons', 'Money Heist', 'Stranger Things', 'The Boys', 'Banshee',
  'Breaking Bad', 'Better Call Saul', 'One Piece (2023)' // Live action version
];

const anime = [
  'Fullmetal Alchemist Brotherhood', 'Tokyo Ghoul', 'Solo Leveling',
  'Jujutsu kaisen', 'Black Clover', 'Demon Slayer', 'Classroom of elite',
  'Bleach', 'Death Note', 'One Piece (1999)', 'Naruto', 'Hunter x Hunter'
];

const singleMovies = [
  'Margin Call', 'Jerry Maguire', 'Top Gun', 'The Girl Next Door', 'Troy',
  'Meet Joe Black', 'We are the millers', 'The popes exorcist', 'Blended',
  'The Conjuring', 'American Pie', 'Passengers', 'Beauty and the Beast',
  'The Lost City', 'Uncharted', 'IT', 'Blue beetle', 'Avatar', 'The Vow',
  'Charlie\'s Angels', 'Snow White and the Huntsman', 'Midnight Sun',
  'Friends with Benefits', 'Men in Black', 'Baby Driver', 'Source Code',
  'Tomorrow war', 'The Great Gatsby', 'Dunkirk', 'Red one',
  'The Age of Adaline', 'The sex tape', 'Beautiful disaster', 'The idea of you',
  'Upgraded', 'Me Before You', 'She\'s the Man', 'The Social Network',
  'lion king', 'Knock Knock', 'hangover', 'The Ultimate Gift', '365 days',
  'wolf of wall street', 'Dude in me', 'Forrest Gump', 'matrix', 'The Judge',
  'It\'s a Boy Girl Thing', 'My fault & Your Fault', 'Through my window',
  'Breathe', 'La La Land', 'Blade Runner 2049', 'Mr. & Mrs. Smith',
  'Enola Homes', 'How to Lose a Guy in 10 Days', 'Joker', 'Whiplash',
  'Gladiator', 'The Dictator', 'Prisoners', 'American Psycho',
  'Shutter Island', 'Shashank Redemption', 'Sherlock Holmes', 'Prestige',
  'Tenet', 'Interstellar', 'Seven', 'The Dark Knight Rises',
  'The Dark Knight', 'Batman begins'
];

// Movie franchises with TMDB collection IDs
const movieFranchises = {
  'mission impossible series': { collectionId: 81945, name: 'Mission: Impossible' },
  'Twilight series': { collectionId: 1544, name: 'Twilight Collection' },
  'Harry Potter Series': { collectionId: 1241, name: 'Harry Potter Collection' },
  'John Wick series': { collectionId: 524497, name: 'John Wick Collection' },
  'Pirates of the Caribbean series': { collectionId: 12, name: 'Pirates of the Caribbean Collection' },
  'fast and furious series': { collectionId: 171483, name: 'Fast & Furious Collection' },
  'Transformers series': { collectionId: 8444, name: 'Transformers Collection' },
  'Fifty Shades series': { collectionId: 311470, name: 'Fifty Shades Collection' },
  'Now You See Me series': { collectionId: 313697, name: 'Now You See Me Collection' },
  'MCU': { collectionId: 86311, name: 'Marvel Cinematic Universe' }, // Will filter to Avengers-related
  'DC series': { collectionId: 131291, name: 'DC Extended Universe Collection' },
  'Mean Girls series': { collectionId: 2815, name: 'Mean Girls Collection' },
  'After series': { collectionId: 543641, name: 'After Collection' },
  'Godzilla series': { collectionId: 137701, name: 'Godzilla Collection' },
  'Lord of the rings': { collectionId: 119, name: 'The Lord of the Rings Collection' },
  'Grown Ups series': { collectionId: 23178, name: 'Grown Ups Collection' }
};

// MCU Avengers-related movies (main storyline)
const mcuAvengersMovies = [
  1724, // Iron Man
  1726, // The Incredible Hulk
  10138, // Iron Man 2
  10195, // Thor
  1771, // Captain America: The First Avenger
  24428, // The Avengers
  100402, // Captain America: The Winter Soldier
  283995, // Guardians of the Galaxy
  102899, // Avengers: Age of Ultron
  99861, // Ant-Man
  315162, // Doctor Strange
  284054, // Captain America: Civil War
  283995, // Guardians of the Galaxy Vol. 2
  337339, // Spider-Man: Homecoming
  348350, // Thor: Ragnarok
  36648, // Black Panther
  36657, // Avengers: Infinity War
  353485, // Ant-Man and the Wasp
  299534, // Avengers: Endgame
  429617, // Spider-Man: Far From Home
  522381, // Spider-Man: No Way Home
  616037, // Doctor Strange in the Multiverse of Madness
  505642, // Thor: Love and Thunder
  436969, // The Marvels
  940551, // Deadpool & Wolverine
];

async function fetchTMDB(endpoint) {
  const url = `${TMDB_BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${TMDB_API_KEY}`;
  
  return new Promise((resolve, reject) => {
    https.get(url, {
      rejectUnauthorized: false // Ignore SSL certificate errors
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (res.statusCode !== 200) {
            reject(new Error(`TMDB API error: ${res.statusCode} ${res.statusMessage}`));
          } else {
            resolve(json);
          }
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', (e) => {
      reject(e);
    });
  });
}

async function searchTV(query) {
  const data = await fetchTMDB(`/search/tv?query=${encodeURIComponent(query)}`);
  return data.results[0];
}

async function searchMovie(query) {
  const data = await fetchTMDB(`/search/movie?query=${encodeURIComponent(query)}`);
  return data.results[0];
}

async function getTVDetails(id) {
  return fetchTMDB(`/tv/${id}?append_to_response=external_ids`);
}

async function getMovieDetails(id) {
  return fetchTMDB(`/movie/${id}?append_to_response=credits,external_ids`);
}

async function getCollectionDetails(id) {
  return fetchTMDB(`/collection/${id}`);
}

function slugify(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function fetchSeriesData() {
  console.log('Fetching series data...');
  const results = [];

  for (const title of series) {
    try {
      console.log(`  Fetching: ${title}`);
      const searchResult = await searchTV(title);
      if (!searchResult) {
        console.log(`    Not found: ${title}`);
        continue;
      }

      const details = await getTVDetails(searchResult.id);
      const posterUrl = details.poster_path ? `${TMDB_IMAGE_BASE}${details.poster_path}` : 'https://via.placeholder.com/500x750/171717/a855f7?text=' + encodeURIComponent(title);
      const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}${details.backdrop_path}` : 'https://via.placeholder.com/1920x1080/171717/a855f7?text=' + encodeURIComponent(title);

      // Skip items without poster
      if (!details.poster_path) {
        console.log(`    Skipped (no poster): ${title}`);
        continue;
      }

      results.push({
        id: `series-${slugify(title)}`,
        title: title,
        description: details.overview || '',
        poster: posterUrl,
        banner: backdropUrl,
        releaseYear: details.first_air_date ? new Date(details.first_air_date).getFullYear() : 0,
        status: details.status || 'completed',
        personalRating: details.vote_average || 0,
        personalReview: '',
        whyItMattered: '',
        isFavorite: false,
        language: 'English',
        networkImage: '',
        providerMetadata: {
          episodes: details.number_of_episodes || 0,
          seasons: details.number_of_seasons || 0,
        },
        genres: details.genres?.map(g => g.name) || [],
        tags: [],
        collections: [],
        watchHistory: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error(`    Error fetching ${title}:`, error.message);
    }
  }

  return results;
}

async function fetchAnimeData() {
  console.log('Fetching anime data...');
  const results = [];

  for (const title of anime) {
    try {
      console.log(`  Fetching: ${title}`);
      const searchResult = await searchTV(title);
      if (!searchResult) {
        console.log(`    Not found: ${title}`);
        continue;
      }

      const details = await getTVDetails(searchResult.id);
      const posterUrl = details.poster_path ? `${TMDB_IMAGE_BASE}${details.poster_path}` : 'https://via.placeholder.com/500x750/171717/a855f7?text=' + encodeURIComponent(title);
      const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}${details.backdrop_path}` : 'https://via.placeholder.com/1920x1080/171717/a855f7?text=' + encodeURIComponent(title);

      // Skip items without poster
      if (!details.poster_path) {
        console.log(`    Skipped (no poster): ${title}`);
        continue;
      }

      // Get studio from production companies
      const studio = details.production_companies?.[0]?.name || '';
      const studioImage = details.production_companies?.[0]?.logo_path 
        ? `${TMDB_IMAGE_BASE}${details.production_companies[0].logo_path}` 
        : '';

      results.push({
        id: `anime-${slugify(title)}`,
        title: title,
        description: details.overview || '',
        poster: posterUrl,
        banner: backdropUrl,
        releaseYear: details.first_air_date ? new Date(details.first_air_date).getFullYear() : 0,
        status: details.status || 'completed',
        personalRating: details.vote_average || 0,
        personalReview: '',
        whyItMattered: '',
        isFavorite: false,
        language: 'Japanese',
        studioImage: studioImage,
        providerMetadata: {
          episodes: details.number_of_episodes || 0,
          seasons: details.number_of_seasons || 0,
        },
        genres: details.genres?.map(g => g.name) || [],
        tags: [],
        collections: [],
        watchHistory: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error(`    Error fetching ${title}:`, error.message);
    }
  }

  return results;
}

async function fetchSingleMoviesData() {
  console.log('Fetching single movies data...');
  const results = [];

  for (const title of singleMovies) {
    try {
      console.log(`  Fetching: ${title}`);
      const searchResult = await searchMovie(title);
      if (!searchResult) {
        console.log(`    Not found: ${title}`);
        continue;
      }

      const details = await getMovieDetails(searchResult.id);
      const posterUrl = details.poster_path ? `${TMDB_IMAGE_BASE}${details.poster_path}` : 'https://via.placeholder.com/500x750/171717/a855f7?text=' + encodeURIComponent(title);
      const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}${details.backdrop_path}` : 'https://via.placeholder.com/1920x1080/171717/a855f7?text=' + encodeURIComponent(title);

      // Skip items without poster
      if (!details.poster_path) {
        console.log(`    Skipped (no poster): ${title}`);
        continue;
      }

      // Get director
      const director = details.credits?.crew?.find(c => c.job === 'Director');
      const directorName = director?.name || '';
      const directorImage = director?.profile_path 
        ? `${TMDB_IMAGE_BASE}${director.profile_path}` 
        : '';

      results.push({
        id: `movie-${slugify(title)}`,
        title: title,
        description: details.overview || '',
        poster: posterUrl,
        banner: backdropUrl,
        releaseYear: details.release_date ? new Date(details.release_date).getFullYear() : 0,
        status: 'completed',
        personalRating: details.vote_average || 0,
        personalReview: '',
        whyItMattered: '',
        isFavorite: false,
        language: 'English',
        directorImage: directorImage,
        runtime: details.runtime || 0,
        genres: details.genres?.map(g => g.name) || [],
        tags: [],
        collections: [],
        watchHistory: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error(`    Error fetching ${title}:`, error.message);
    }
  }

  return results;
}

async function fetchFranchiseMoviesData() {
  console.log('Fetching franchise movies data...');
  const results = [];

  for (const [franchiseKey, franchise] of Object.entries(movieFranchises)) {
    try {
      console.log(`  Fetching franchise: ${franchise.name}`);

      if (franchiseKey === 'MCU') {
        // Special handling for MCU - only Avengers-related movies
        for (const movieId of mcuAvengersMovies) {
          try {
            const details = await getMovieDetails(movieId);
            const posterUrl = details.poster_path ? `${TMDB_IMAGE_BASE}${details.poster_path}` : 'https://via.placeholder.com/500x750/171717/a855f7?text=' + encodeURIComponent(details.title);
            const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}${details.backdrop_path}` : 'https://via.placeholder.com/1920x1080/171717/a855f7?text=' + encodeURIComponent(details.title);

            // Skip items without poster
            if (!details.poster_path) {
              console.log(`      Skipped (no poster): ${details.title}`);
              continue;
            }

            const director = details.credits?.crew?.find(c => c.job === 'Director');
            const directorName = director?.name || '';
            const directorImage = director?.profile_path 
              ? `${TMDB_IMAGE_BASE}${director.profile_path}` 
              : '';

            results.push({
              id: `movie-${slugify(details.title)}`,
              title: details.title,
              description: details.overview || '',
              poster: posterUrl,
              banner: backdropUrl,
              releaseYear: details.release_date ? new Date(details.release_date).getFullYear() : 0,
              status: 'completed',
              personalRating: details.vote_average || 0,
              personalReview: '',
              whyItMattered: '',
              isFavorite: false,
              language: 'English',
              directorImage: directorImage,
              runtime: details.runtime || 0,
              genres: details.genres?.map(g => g.name) || [],
              tags: [franchise.name],
              collections: [],
              watchHistory: [],
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            console.log(`    Fetched: ${details.title}`);
          } catch (error) {
            console.error(`      Error fetching movie ${movieId}:`, error.message);
          }
        }
      } else {
        // Regular franchise - fetch all movies in collection
        const collection = await getCollectionDetails(franchise.collectionId);
        for (const part of collection.parts) {
          try {
            const details = await getMovieDetails(part.id);
            const posterUrl = details.poster_path ? `${TMDB_IMAGE_BASE}${details.poster_path}` : 'https://via.placeholder.com/500x750/171717/a855f7?text=' + encodeURIComponent(details.title);
            const backdropUrl = details.backdrop_path ? `${TMDB_IMAGE_BASE}${details.backdrop_path}` : 'https://via.placeholder.com/1920x1080/171717/a855f7?text=' + encodeURIComponent(details.title);

            // Skip items without poster
            if (!details.poster_path) {
              console.log(`      Skipped (no poster): ${details.title}`);
              continue;
            }

            const director = details.credits?.crew?.find(c => c.job === 'Director');
            const directorName = director?.name || '';
            const directorImage = director?.profile_path 
              ? `${TMDB_IMAGE_BASE}${director.profile_path}` 
              : '';

            results.push({
              id: `movie-${slugify(details.title)}`,
              title: details.title,
              description: details.overview || '',
              poster: posterUrl,
              banner: backdropUrl,
              releaseYear: details.release_date ? new Date(details.release_date).getFullYear() : 0,
              status: 'completed',
              personalRating: details.vote_average || 0,
              personalReview: '',
              whyItMattered: '',
              isFavorite: false,
              language: 'English',
              directorImage: directorImage,
              runtime: details.runtime || 0,
              genres: details.genres?.map(g => g.name) || [],
              tags: [franchise.name],
              collections: [],
              watchHistory: [],
              createdAt: new Date(),
              updatedAt: new Date(),
            });
            console.log(`    Fetched: ${details.title}`);
          } catch (error) {
            console.error(`      Error fetching ${part.title}:`, error.message);
          }
        }
      }
    } catch (error) {
      console.error(`    Error fetching franchise ${franchise.name}:`, error.message);
    }
  }

  return results;
}

async function main() {
  if (TMDB_API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
    console.error('ERROR: Please set your TMDB API key');
    console.error('Get your free API key from: https://www.themoviedb.org/settings/api');
    console.error('Then run: TMDB_API_KEY=your_key node fetch-tmdb-data.js');
    process.exit(1);
  }

  console.log('Starting TMDB data fetch...');
  console.log('=====================================');

  const seriesData = await fetchSeriesData();
  const animeData = await fetchAnimeData();
  const singleMoviesData = await fetchSingleMoviesData();
  const franchiseMoviesData = await fetchFranchiseMoviesData();

  const allData = {
    series: seriesData,
    anime: animeData,
    movies: [...singleMoviesData, ...franchiseMoviesData]
  };

  console.log('=====================================');
  console.log(`Fetched ${seriesData.length} series`);
  console.log(`Fetched ${animeData.length} anime`);
  console.log(`Fetched ${singleMoviesData.length} single movies`);
  console.log(`Fetched ${franchiseMoviesData.length} franchise movies`);
  console.log(`Total: ${seriesData.length + animeData.length + singleMoviesData.length + franchiseMoviesData.length} items`);

  // Save to file
  const outputPath = path.join(__dirname, 'tmdb-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(allData, null, 2));
  console.log(`\nData saved to: ${outputPath}`);
}

main().catch(console.error);
