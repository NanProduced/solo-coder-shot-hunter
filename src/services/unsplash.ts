import { ImageMetadata, UnsplashPhoto } from '@/types';
import { getUnsplashAccessKey } from '@/lib/config';

const UNSPLASH_API_BASE = 'https://api.unsplash.com';

function mapUnsplashPhotoToMetadata(photo: UnsplashPhoto): ImageMetadata {
  const tags: string[] = [];
  
  if (photo.alt_description) {
    tags.push(...photo.alt_description.split(/[\s,;]+/).filter(Boolean));
  }
  if (photo.description) {
    tags.push(...photo.description.split(/[\s,;]+/).filter(Boolean));
  }
  
  return {
    id: `unsplash-${photo.id}`,
    url: photo.urls.regular,
    thumbnailUrl: photo.urls.small,
    width: photo.width,
    height: photo.height,
    source: 'unsplash',
    author: {
      name: photo.user.name,
      url: photo.user.links.html,
      avatar: photo.user.profile_image.medium,
    },
    title: photo.alt_description || photo.description || 'Untitled',
    description: photo.description || photo.alt_description,
    tags: [...new Set(tags)],
    downloadUrl: photo.urls.full,
    pageUrl: photo.links.html,
    aspectRatio: photo.width / photo.height,
  };
}

export interface UnsplashSearchResponse {
  total: number;
  total_pages: number;
  results: UnsplashPhoto[];
}

export async function searchUnsplash(
  query: string,
  options: {
    perPage?: number;
    page?: number;
    orientation?: 'landscape' | 'portrait' | 'squarish';
    color?: string;
    orderBy?: 'relevant' | 'latest' | 'editorial';
  } = {}
): Promise<ImageMetadata[]> {
  const accessKey = getUnsplashAccessKey();
  
  if (!accessKey) {
    console.warn('Unsplash API key not configured, skipping Unsplash search');
    return [];
  }
  
  const params = new URLSearchParams({
    query,
    per_page: (options.perPage || 20).toString(),
    page: (options.page || 1).toString(),
  });
  
  if (options.orientation) {
    params.append('orientation', options.orientation);
  }
  
  if (options.color) {
    params.append('color', options.color);
  }
  
  if (options.orderBy) {
    params.append('order_by', options.orderBy);
  }
  
  try {
    const response = await fetch(
      `${UNSPLASH_API_BASE}/search/photos?${params.toString()}`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Unsplash API error: ${response.status} - ${errorText}`);
    }
    
    const data: UnsplashSearchResponse = await response.json();
    
    return data.results.map(mapUnsplashPhotoToMetadata);
  } catch (error) {
    console.error('Unsplash search failed:', error);
    return [];
  }
}

export async function getUnsplashPhotoById(
  photoId: string
): Promise<ImageMetadata | null> {
  const accessKey = getUnsplashAccessKey();
  
  if (!accessKey) {
    return null;
  }
  
  try {
    const response = await fetch(
      `${UNSPLASH_API_BASE}/photos/${photoId}`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );
    
    if (!response.ok) {
      return null;
    }
    
    const photo: UnsplashPhoto = await response.json();
    return mapUnsplashPhotoToMetadata(photo);
  } catch (error) {
    console.error('Failed to get Unsplash photo:', error);
    return null;
  }
}

export async function trackDownload(
  photoId: string
): Promise<void> {
  const accessKey = getUnsplashAccessKey();
  
  if (!accessKey) {
    return;
  }
  
  try {
    await fetch(
      `${UNSPLASH_API_BASE}/photos/${photoId}/download`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );
  } catch (error) {
    console.error('Failed to track Unsplash download:', error);
  }
}
