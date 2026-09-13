import { NextResponse } from 'next/server';

// GitHub API Configuration
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO_OWNER = process.env.GITHUB_REPO_OWNER || 'Sasireddy001';
const GITHUB_REPO_NAME = process.env.GITHUB_REPO_NAME || 'bingewatch';
const GITHUB_BRANCH = process.env.GITHUB_BRANCH || 'master';
const GITHUB_API_URL = 'https://api.github.com';

interface GitHubFileResponse {
  content: string;
  sha: string;
}

interface ExistingItem {
  title: string;
  releaseYear: number;
  type: string;
}

export async function POST(request: Request) {
  try {
    const items = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Invalid items array' }, { status: 400 });
    }

    // Debug: Check if GitHub is configured
    console.log('GITHUB_TOKEN exists:', !!GITHUB_TOKEN);
    console.log('GITHUB_TOKEN length:', GITHUB_TOKEN?.length);
    console.log('GITHUB_REPO_OWNER:', GITHUB_REPO_OWNER);
    console.log('GITHUB_REPO_NAME:', GITHUB_REPO_NAME);
    console.log('GITHUB_BRANCH:', GITHUB_BRANCH);

    if (!GITHUB_TOKEN) {
      return NextResponse.json({
        error: 'GitHub not configured',
        debug: {
          hasToken: !!GITHUB_TOKEN,
          tokenLength: GITHUB_TOKEN?.length,
          repoOwner: GITHUB_REPO_OWNER,
          repoName: GITHUB_REPO_NAME,
          branch: GITHUB_BRANCH
        },
        fallback: true,
        snippet: generateTypeScriptSnippet(items)
      }, { status: 400 });
    }

    // Step 1: Get the current file from GitHub
    const filePath = 'src/store/mediaStore.ts';
    const getFileUrl = `${GITHUB_API_URL}/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}?ref=${GITHUB_BRANCH}`;

    const fileResponse = await fetch(getFileUrl, {
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!fileResponse.ok) {
      const errorData = await fileResponse.json();
      return NextResponse.json({
        error: 'Failed to fetch file from GitHub',
        details: errorData.message,
        fallback: true,
        snippet: generateTypeScriptSnippet(items)
      }, { status: 500 });
    }

    const fileData: GitHubFileResponse = await fileResponse.json();
    const currentContent = Buffer.from(fileData.content, 'base64').toString('utf-8');
    const currentSha = fileData.sha;

    // Step 2: Parse existing items for duplicate detection
    const existingItems = parseExistingItems(currentContent);

    // Step 3: Filter out duplicates
    const { filteredItems, duplicates } = filterDuplicates(items, existingItems);

    if (filteredItems.length === 0) {
      return NextResponse.json({
        error: 'All items are duplicates',
        duplicates: duplicates,
        message: 'No new items to import'
      }, { status: 400 });
    }

    if (duplicates.length > 0) {
      console.log(`Filtered out ${duplicates.length} duplicate items:`, duplicates);
    }

    // Step 4: Validate item structure before generating code
    const structureValidation = validateItemStructure(filteredItems);
    if (!structureValidation.valid) {
      return NextResponse.json({
        error: 'Item structure validation failed',
        details: structureValidation.errors,
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    // Step 5: Generate the new items as TypeScript code
    const newItemsCode = filteredItems.map((item: any, index: number) => {
      const id = `showcase-${Date.now()}-${index}`;
      return `  {
    id: '${id}',
    title: '${escapeTypeScriptString(item.title)}',
    ${item.originalTitle ? `originalTitle: '${escapeTypeScriptString(item.originalTitle)}',` : ''}
    description: '${escapeTypeScriptString(item.description)}',
    type: '${item.type}',
    category: '${escapeTypeScriptString(item.category)}',
    genres: ${JSON.stringify(item.genres)},
    poster: '${item.poster}',
    banner: '${item.banner}',
    releaseYear: ${item.releaseYear},
    ${item.releaseDate ? `releaseDate: '${item.releaseDate}',` : ''}
    status: '${item.status}',
    personalRating: ${item.personalRating},
    personalReview: '${escapeTypeScriptString(item.personalReview)}',
    ${item.whyItMattered ? `whyItMattered: '${escapeTypeScriptString(item.whyItMattered)}',` : ''}
    isFavorite: ${item.isFavorite},
    language: '${item.language}',
    runtime: ${item.runtime},
    platform: '${escapeTypeScriptString(item.platform)}',
    tags: ${JSON.stringify(item.tags)},
    collections: ${JSON.stringify(item.collections)},
    watchHistory: [],
    providerMetadata: ${JSON.stringify(item.providerMetadata)},
    createdAt: new Date(),
    updatedAt: new Date()
  }`;
    }).join(',\n');

    // Step 6: Validate generated TypeScript syntax
    const validationError = validateTypeScriptSyntax(newItemsCode);
    if (validationError) {
      return NextResponse.json({
        error: 'Generated TypeScript has syntax errors',
        details: validationError,
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    // Step 7: Insert the new items into the array
    const arrayDeclaration = 'const rawShowcaseItems: MediaItem[] = [';
    const arrayStart = currentContent.indexOf(arrayDeclaration);
    if (arrayStart === -1) {
      return NextResponse.json({
        error: 'Could not find rawShowcaseItems array declaration',
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    // Find the opening bracket position (after the declaration)
    const openingBracketPos = arrayStart + arrayDeclaration.length - 1; // Position of '['
    if (currentContent[openingBracketPos] !== '[') {
      return NextResponse.json({
        error: 'Could not find opening bracket in array declaration',
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    // Find the matching closing bracket, accounting for nested arrays
    let bracketCount = 0;
    let arrayEnd = -1;

    for (let i = openingBracketPos; i < currentContent.length; i++) {
      const char = currentContent[i];
      if (char === '[') {
        bracketCount++;
      } else if (char === ']') {
        bracketCount--;
        if (bracketCount === 0) {
          arrayEnd = i;
          break;
        }
      }
    }

    if (arrayEnd === -1) {
      return NextResponse.json({
        error: 'Could not find matching closing bracket for rawShowcaseItems array',
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    const beforeArray = currentContent.substring(0, arrayEnd);
    const afterArray = currentContent.substring(arrayEnd);

    // Check if the last item has a trailing comma
    const lastCharBeforeBracket = beforeArray.trim().slice(-1);
    const hasTrailingComma = lastCharBeforeBracket === ',';

    // Add separator only if there's no trailing comma
    const existingItemsContent = beforeArray.substring(beforeArray.lastIndexOf('[') + 1).trim();
    const separator = existingItemsContent.length > 0 && !hasTrailingComma ? ',\n' : '\n';

    const newContent = beforeArray + separator + newItemsCode + afterArray;

    // Step 7.5: Validate the complete file content
    const fullFileValidation = validateCompleteFile(newContent);
    if (!fullFileValidation.valid) {
      return NextResponse.json({
        error: 'Generated file has structural errors',
        details: fullFileValidation.errors,
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    // Step 8: Create a commit in GitHub
    const updateFileUrl = `${GITHUB_API_URL}/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;

    const commitMessage = `Bulk import ${filteredItems.length} media items via Smart Import Wizard${duplicates.length > 0 ? ` (${duplicates.length} duplicates filtered)` : ''}`;

    const updateResponse = await fetch(updateFileUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: commitMessage,
        content: Buffer.from(newContent).toString('base64'),
        sha: currentSha,
        branch: GITHUB_BRANCH,
      }),
    });

    if (!updateResponse.ok) {
      const errorData = await updateResponse.json();
      return NextResponse.json({
        error: 'Failed to update file in GitHub',
        details: errorData.message,
        fallback: true,
        snippet: generateTypeScriptSnippet(filteredItems)
      }, { status: 500 });
    }

    const updateData = await updateResponse.json();

    return NextResponse.json({
      success: true,
      message: `Added ${filteredItems.length} items to showcase and pushed to GitHub. Vercel will deploy automatically.${duplicates.length > 0 ? ` ${duplicates.length} duplicates were filtered.` : ''}`,
      itemsAdded: filteredItems.length,
      duplicatesFiltered: duplicates.length,
      duplicates: duplicates,
      commitSha: updateData.commit.sha,
      deploymentUrl: `https://github.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/commit/${updateData.commit.sha}`
    });
  } catch (error) {
    console.error('Error adding to showcase:', error);
    const items = await request.json().catch(() => []);
    return NextResponse.json({
      error: 'Failed to add items to showcase',
      details: error instanceof Error ? error.message : 'Unknown error',
      fallback: true,
      snippet: Array.isArray(items) ? generateTypeScriptSnippet(items) : ''
    }, { status: 500 });
  }
}

// Parse existing items from rawShowcaseItems array
function parseExistingItems(content: string): ExistingItem[] {
  const items: ExistingItem[] = [];
  const arrayStart = content.indexOf('const rawShowcaseItems: MediaItem[] = [');
  
  if (arrayStart === -1) return items;

  let bracketCount = 0;
  let inArray = false;
  let arrayEnd = -1;

  for (let i = arrayStart; i < content.length; i++) {
    const char = content[i];
    if (char === '[') {
      bracketCount++;
      inArray = true;
    } else if (char === ']') {
      bracketCount--;
      if (bracketCount === 0 && inArray) {
        arrayEnd = i;
        break;
      }
    }
  }

  if (arrayEnd === -1) return items;

  const arrayContent = content.substring(arrayStart, arrayEnd + 1);

  // Extract title, releaseYear, and type from each item
  const itemRegex = /title:\s*'([^']+)'.*?releaseYear:\s*(\d+).*?type:\s*'([^']+)'/g;
  let match;
  while ((match = itemRegex.exec(arrayContent)) !== null) {
    items.push({
      title: match[1],
      releaseYear: parseInt(match[2]),
      type: match[3]
    });
  }

  return items;
}

// Filter out duplicates based on title + year + type
function filterDuplicates(newItems: any[], existingItems: ExistingItem[]) {
  const duplicates: any[] = [];
  const filtered: any[] = [];

  for (const newItem of newItems) {
    const isDuplicate = existingItems.some(existing => 
      existing.title.toLowerCase() === newItem.title.toLowerCase() &&
      existing.releaseYear === newItem.releaseYear &&
      existing.type === newItem.type
    );

    if (isDuplicate) {
      duplicates.push(newItem);
    } else {
      filtered.push(newItem);
    }
  }

  return { filteredItems: filtered, duplicates };
}

// Validate item structure before generating TypeScript
function validateItemStructure(items: any[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const prefix = `Item ${i + 1} (${item.title || 'unknown'}):`;

    // Required fields
    if (!item.title || typeof item.title !== 'string') {
      errors.push(`${prefix} Missing or invalid title`);
    }
    if (!item.type || typeof item.type !== 'string') {
      errors.push(`${prefix} Missing or invalid type`);
    }
    if (!item.category || typeof item.category !== 'string') {
      errors.push(`${prefix} Missing or invalid category`);
    }
    if (!item.status || typeof item.status !== 'string') {
      errors.push(`${prefix} Missing or invalid status`);
    }
    if (!item.releaseYear || typeof item.releaseYear !== 'number') {
      errors.push(`${prefix} Missing or invalid releaseYear`);
    }

    // Type validation
    if (item.genres && !Array.isArray(item.genres)) {
      errors.push(`${prefix} genres must be an array`);
    }
    if (item.tags && !Array.isArray(item.tags)) {
      errors.push(`${prefix} tags must be an array`);
    }
    if (item.collections && !Array.isArray(item.collections)) {
      errors.push(`${prefix} collections must be an array`);
    }
    if (item.personalRating && typeof item.personalRating !== 'number') {
      errors.push(`${prefix} personalRating must be a number`);
    }
    if (item.runtime && typeof item.runtime !== 'number') {
      errors.push(`${prefix} runtime must be a number`);
    }
    if (item.isFavorite && typeof item.isFavorite !== 'boolean') {
      errors.push(`${prefix} isFavorite must be a boolean`);
    }

    // Valid enum values
    const validTypes = ['movie', 'anime', 'series', 'game', 'music'];
    if (item.type && !validTypes.includes(item.type)) {
      errors.push(`${prefix} Invalid type: ${item.type}`);
    }

    const validStatuses = ['watching', 'playing', 'completed', 'planned', 'dropped'];
    if (item.status && !validStatuses.includes(item.status)) {
      errors.push(`${prefix} Invalid status: ${item.status}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

// Basic TypeScript syntax validation
function validateTypeScriptSyntax(code: string): string | null {
  const errors: string[] = [];

  // Check for unmatched quotes (ignoring escaped quotes)
  const unescapedQuotes = code.replace(/\\'/g, '');
  const singleQuotes = (unescapedQuotes.match(/'/g) || []).length;
  if (singleQuotes % 2 !== 0) {
    errors.push('Unmatched single quotes');
  }

  // Check for unmatched braces
  const openBraces = (code.match(/{/g) || []).length;
  const closeBraces = (code.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push('Unmatched braces');
  }

  // Check for unmatched brackets
  const openBrackets = (code.match(/\[/g) || []).length;
  const closeBrackets = (code.match(/\]/g) || []).length;
  if (openBrackets !== closeBrackets) {
    errors.push('Unmatched brackets');
  }

  // Check for unmatched parentheses
  const openParens = (code.match(/\(/g) || []).length;
  const closeParens = (code.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    errors.push('Unmatched parentheses');
  }

  // Check for malformed array declaration
  if (code.includes('MediaItem[') && !code.includes('MediaItem[]')) {
    errors.push('Malformed MediaItem[] declaration');
  }

  // Check for double commas
  if (code.includes(',,')) {
    errors.push('Double commas detected');
  }

  // Check for missing commas between objects
  if (code.match(/}\s*{/)) {
    errors.push('Missing comma between objects');
  }

  return errors.length > 0 ? errors.join(', ') : null;
}

// Validate complete file structure
function validateCompleteFile(content: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check that rawShowcaseItems declaration is intact
  if (!content.includes('const rawShowcaseItems: MediaItem[] = [')) {
    errors.push('rawShowcaseItems declaration is malformed');
  }

  // Check that the array is properly closed
  const arrayStart = content.indexOf('const rawShowcaseItems: MediaItem[] = [');
  if (arrayStart !== -1) {
    let bracketCount = 0;
    let foundOpening = false;
    for (let i = arrayStart; i < content.length; i++) {
      if (content[i] === '[') {
        bracketCount++;
        foundOpening = true;
      } else if (content[i] === ']') {
        bracketCount--;
        if (bracketCount === 0 && foundOpening) {
          // Found matching closing bracket
          break;
        }
      }
    }
    if (bracketCount !== 0) {
      errors.push('rawShowcaseItems array has unbalanced brackets');
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function escapeTypeScriptString(str: string): string {
  if (!str) return '';
  return str
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

function generateTypeScriptSnippet(items: any[]): string {
  return items.map((item: any, index: number) => {
    const id = `showcase-${Date.now()}-${index}`;
    return `  {
    id: '${id}',
    title: '${escapeTypeScriptString(item.title)}',
    ${item.originalTitle ? `originalTitle: '${escapeTypeScriptString(item.originalTitle)}',` : ''}
    description: '${escapeTypeScriptString(item.description)}',
    type: '${item.type}',
    category: '${escapeTypeScriptString(item.category)}',
    genres: ${JSON.stringify(item.genres)},
    poster: '${item.poster}',
    banner: '${item.banner}',
    releaseYear: ${item.releaseYear},
    ${item.releaseDate ? `releaseDate: '${item.releaseDate}',` : ''}
    status: '${item.status}',
    personalRating: ${item.personalRating},
    personalReview: '${escapeTypeScriptString(item.personalReview)}',
    ${item.whyItMattered ? `whyItMattered: '${escapeTypeScriptString(item.whyItMattered)}',` : ''}
    isFavorite: ${item.isFavorite},
    language: '${item.language}',
    runtime: ${item.runtime},
    platform: '${escapeTypeScriptString(item.platform)}',
    tags: ${JSON.stringify(item.tags)},
    collections: ${JSON.stringify(item.collections)},
    watchHistory: [],
    providerMetadata: ${JSON.stringify(item.providerMetadata)},
    createdAt: new Date(),
    updatedAt: new Date(),
  }`;
  }).join(',\n');
}
