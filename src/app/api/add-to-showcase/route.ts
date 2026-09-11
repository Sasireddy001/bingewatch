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

export async function POST(request: Request) {
  try {
    const items = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Invalid items array' }, { status: 400 });
    }

    // Check if GitHub is configured
    if (!GITHUB_TOKEN) {
      return NextResponse.json({
        error: 'GitHub not configured',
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

    // Step 2: Generate the new items as TypeScript code
    const newItemsCode = items.map((item: any, index: number) => {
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

    // Step 3: Insert the new items into the array
    const arrayStart = currentContent.indexOf('const rawShowcaseItems: MediaItem[] = [');
    if (arrayStart === -1) {
      return NextResponse.json({
        error: 'Could not find rawShowcaseItems array',
        fallback: true,
        snippet: generateTypeScriptSnippet(items)
      }, { status: 500 });
    }

    // Find the closing bracket of the array
    let bracketCount = 0;
    let inArray = false;
    let arrayEnd = -1;

    for (let i = arrayStart; i < currentContent.length; i++) {
      const char = currentContent[i];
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

    if (arrayEnd === -1) {
      return NextResponse.json({
        error: 'Could not find end of rawShowcaseItems array',
        fallback: true,
        snippet: generateTypeScriptSnippet(items)
      }, { status: 500 });
    }

    const beforeArray = currentContent.substring(0, arrayEnd);
    const afterArray = currentContent.substring(arrayEnd);

    // Add a comma before the new items if the array is not empty
    const existingItems = beforeArray.substring(beforeArray.lastIndexOf('[') + 1).trim();
    const separator = existingItems.length > 0 ? ',\n' : '\n';

    const newContent = beforeArray + separator + newItemsCode + afterArray;

    // Step 4: Create a commit in GitHub
    const updateFileUrl = `${GITHUB_API_URL}/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${filePath}`;

    const commitMessage = `Bulk import ${items.length} media items via Smart Import Wizard`;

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
        snippet: generateTypeScriptSnippet(items)
      }, { status: 500 });
    }

    const updateData = await updateResponse.json();

    return NextResponse.json({
      success: true,
      message: `Added ${items.length} items to showcase and pushed to GitHub. Vercel will deploy automatically.`,
      itemsAdded: items.length,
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

function escapeTypeScriptString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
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
