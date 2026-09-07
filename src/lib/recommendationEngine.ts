// Recommendation Engine - Recommends similar content based on genres, tags, collections, and ratings

export interface RecommendationScore {
  itemId: string;
  score: number;
  reasons: string[];
}

export function calculateSimilarity(
  item1: {
    genres: string[];
    tags: string[];
    collections: string[];
    rating?: number;
    type: string;
  },
  item2: {
    genres: string[];
    tags: string[];
    collections: string[];
    rating?: number;
    type: string;
  }
): number {
  let score = 0;

  // Genre match (40% weight)
  const genreOverlap = item1.genres.filter((g) => item2.genres.includes(g)).length;
  const genreScore = genreOverlap > 0 ? (genreOverlap / Math.max(item1.genres.length, item2.genres.length)) * 40 : 0;
  score += genreScore;

  // Tag match (30% weight)
  const tagOverlap = item1.tags.filter((t) => item2.tags.includes(t)).length;
  const tagScore = tagOverlap > 0 ? (tagOverlap / Math.max(item1.tags.length, item2.tags.length || 1)) * 30 : 0;
  score += tagScore;

  // Collection match (20% weight)
  const collectionOverlap = item1.collections.filter((c) => item2.collections.includes(c)).length;
  const collectionScore = collectionOverlap > 0 ? (collectionOverlap / Math.max(item1.collections.length, item2.collections.length || 1)) * 20 : 0;
  score += collectionScore;

  // Rating proximity (10% weight)
  if (item1.rating && item2.rating) {
    const ratingDiff = Math.abs(item1.rating - item2.rating);
    const ratingScore = Math.max(0, 10 - ratingDiff) / 10 * 10;
    score += ratingScore;
  }

  // Type match (bonus/penalty)
  if (item1.type === item2.type) {
    score += 5; // Bonus for same type
  }

  return score;
}

export function getRecommendations(
  targetItem: {
    id: string;
    genres: string[];
    tags: string[];
    collections: string[];
    rating?: number;
    type: string;
  },
  allItems: Array<{
    id: string;
    title: string;
    genres: string[];
    tags: string[];
    collections: string[];
    rating?: number;
    type: string;
  }>,
  limit: number = 10
): RecommendationScore[] {
  const scores: RecommendationScore[] = [];

  for (const item of allItems) {
    if (item.id === targetItem.id) continue;

    const similarity = calculateSimilarity(targetItem, item);
    const reasons: string[] = [];

    if (similarity > 0) {
      // Generate reasons
      const genreOverlap = targetItem.genres.filter((g) => item.genres.includes(g));
      if (genreOverlap.length > 0) {
        reasons.push(`Similar genres: ${genreOverlap.join(', ')}`);
      }

      const tagOverlap = targetItem.tags.filter((t) => item.tags.includes(t));
      if (tagOverlap.length > 0) {
        reasons.push(`Similar tags: ${tagOverlap.join(', ')}`);
      }

      const collectionOverlap = targetItem.collections.filter((c) => item.collections.includes(c));
      if (collectionOverlap.length > 0) {
        reasons.push(`In same collection: ${collectionOverlap.join(', ')}`);
      }

      if (targetItem.rating && item.rating && Math.abs(targetItem.rating - item.rating) < 1) {
        reasons.push('Similar rating');
      }

      if (targetItem.type === item.type) {
        reasons.push(`Same type (${item.type})`);
      }

      scores.push({
        itemId: item.id,
        score: similarity,
        reasons,
      });
    }
  }

  // Sort by score and return top N
  return scores
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function getRecommendationsByType(
  type: 'movie' | 'anime' | 'series' | 'game',
  allItems: Array<{
    id: string;
    title: string;
    genres: string[];
    tags: string[];
    collections: string[];
    rating?: number;
    type: string;
  }>,
  limit: number = 10
): RecommendationScore[] {
  const typeItems = allItems.filter((item) => item.type === type);
  const ratedItems = typeItems.filter((item) => item.rating && item.rating >= 8);

  return ratedItems
    .map((item) => ({
      itemId: item.id,
      score: item.rating || 0,
      reasons: [`Highly rated ${type} (${item.rating}/10)`],
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
