import { ImageMetadata, PexelsPhoto } from '@/types';
import { getPexelsApiKey } from '@/lib/config';

const PEXELS_API_BASE = 'https://api.pexels.com/v1';

export interface PexelsSearchResponse {
  total_results: number;
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
  next_page?: string;
  prev_page?: string;
}

function mapPexelsPhotoToMetadata(photo: PexelsPhoto): ImageMetadata {
  const tags = photo.alt ? photo.alt.split(/[\s,;]+/).filter(Boolean) : [];
  
  return {
    id: `pexels-${photo.id}`,
    url: photo.src.large2x,
    thumbnailUrl: photo.src.medium,
    width: photo.width,
    height: photo.height,
    source: 'pexels',
    author: {
      name: photo.photographer,
      url: photo.photographer_url,
    },
    title: photo.alt || 'Untitled',
    description: photo.alt,
    tags,
    downloadUrl: photo.src.original,
    pageUrl: photo.url,
    aspectRatio: photo.width / photo.height,
  };
}

export async function searchPexels(
  query: string,
  options: {
    perPage?: number;
    page?: number;
    orientation?: 'landscape' | 'portrait' | 'square';
    color?: string;
  } = {}
): Promise<ImageMetadata[]> {
  const apiKey = getPexelsApiKey();
  
  if (!apiKey) {
    console.warn('Pexels API key not configured, skipping Pexels search');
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
  
  try {
    const response = await fetch(
      `${PEXELS_API_BASE}/search?${params.toString()}`,
      {
        headers: {
          'Authorization': apiKey,
        },
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Pexels API error: ${response.status} - ${errorText}`);
    }
    
    const data: PexelsSearchResponse = await response.json();
    
    return data.photos.map(mapPexelsPhotoToMetadata);
  } catch (error) {
    console.error('Pexels search failed:', error);
    return [];
  }
}

export async function getPexelsPhotoById(
  photoId: number
): Promise<ImageMetadata | null> {
  const apiKey = getPexelsApiKey();
  
  if (!apiKey) {
    return null;
  }
  
  try {
    const response = await fetch(
      `${PEXELS_API_BASE}/photos/${photoId}`,
      {
        headers: {
          'Authorization': apiKey,
        },
      }
    );
    
    if (!response.ok) {
      return null;
    }
    
    const photo: PexelsPhoto = await response.json();
    return mapPexelsPhotoToMetadata(photo);
  } catch (error) {
    console.error('Failed to get Pexels photo:', error);
    return null;
  }
}
