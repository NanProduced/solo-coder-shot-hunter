import { ImageMetadata, ImageWithSimilarity, SearchQuery, SearchResult } from '@/types';
import { getSearchConfig } from '@/lib/config';
import { searchPexels } from './pexels';
import { searchUnsplash } from './unsplash';
import { buildSearchQuery, createFallbackQuery } from './query-parser';
import { calculateSimilarity, deduplicateImages, filterImages } from './similarity';

export interface SearchOptions {
  query: string;
  resultCount?: number;
  minSimilarity?: number;
  minWidth?: number;
  minHeight?: number;
  usePexels?: boolean;
  useUnsplash?: boolean;
}

function ensureValidQuery(query: SearchQuery, originalUserQuery: string): SearchQuery {
  if (!query.optimizedQuery || !query.optimizedQuery.trim()) {
    console.warn('optimizedQuery is empty, using fallback');
    const fallback = createFallbackQuery(originalUserQuery);
    return {
      originalQuery: query.originalQuery,
      optimizedQuery: fallback.optimizedQuery,
      keywords: fallback.keywords,
      style: query.style,
      orientation: query.orientation,
      color: query.color,
    };
  }
  return query;
}

export async function searchImages(
  options: SearchOptions
): Promise<SearchResult> {
  const startTime = Date.now();
  const config = getSearchConfig();
  
  const resultCount = options.resultCount || config.resultCount;
  const minSimilarity = options.minSimilarity ?? config.similarityThreshold;
  const minWidth = options.minWidth || config.minWidth;
  const minHeight = options.minHeight || config.minHeight;
  
  const searchQuery = ensureValidQuery(
    await buildSearchQuery(options.query),
    options.query
  );
  
  const pexelsPromise = options.usePexels !== false
    ? searchPexels(searchQuery.optimizedQuery, {
        perPage: Math.min(30, resultCount * 3),
        orientation: searchQuery.orientation as 'landscape' | 'portrait' | 'square' | undefined,
        color: searchQuery.color,
      })
    : Promise.resolve([] as ImageMetadata[]);
  
  const unsplashPromise = options.useUnsplash !== false
    ? searchUnsplash(searchQuery.optimizedQuery, {
        perPage: Math.min(30, resultCount * 3),
        orientation: searchQuery.orientation as 'landscape' | 'portrait' | 'squarish' | undefined,
        color: searchQuery.color,
        orderBy: 'relevant',
      })
    : Promise.resolve([] as ImageMetadata[]);
  
  const [pexelsImages, unsplashImages] = await Promise.all([
    pexelsPromise,
    unsplashPromise,
  ]);
  
  const allImages = [...pexelsImages, ...unsplashImages];
  
  if (allImages.length === 0) {
    return {
      images: [],
      totalFound: 0,
      query: searchQuery,
      searchTime: Date.now() - startTime,
      sources: {
        pexels: 0,
        unsplash: 0,
      },
    };
  }
  
  const similarityResult = await calculateSimilarity(
    searchQuery.optimizedQuery,
    allImages
  );
  
  let filteredImages = filterImages(similarityResult.images, {
    minSimilarity,
    minWidth,
    minHeight,
  });
  
  filteredImages = await deduplicateImages(filteredImages, 0.9);
  
  if (filteredImages.length > resultCount) {
    filteredImages = filteredImages.slice(0, resultCount);
  }
  
  const finalImages: ImageMetadata[] = filteredImages.map(img => {
    const { similarity, embedding, ...metadata } = img;
    return metadata;
  });
  
  const searchTime = Date.now() - startTime;
  
  return {
    images: finalImages,
    totalFound: allImages.length,
    query: searchQuery,
    searchTime,
    sources: {
      pexels: pexelsImages.length,
      unsplash: unsplashImages.length,
    },
  };
}

export async function searchWithProgress(
  options: SearchOptions,
  onProgress: (progress: { stage: string; message: string }) => void
): Promise<SearchResult> {
  onProgress({ stage: 'parsing', message: 'AI正在理解您的搜索需求...' });
  
  const config = getSearchConfig();
  const searchQuery = ensureValidQuery(
    await buildSearchQuery(options.query),
    options.query
  );
  
  onProgress({ stage: 'searching', message: `正在搜索 ${searchQuery.optimizedQuery} 相关图片...` });
  
  const resultCount = options.resultCount || config.resultCount;
  const minSimilarity = options.minSimilarity ?? config.similarityThreshold;
  const minWidth = options.minWidth || config.minWidth;
  const minHeight = options.minHeight || config.minHeight;
  
  const pexelsPromise = options.usePexels !== false
    ? searchPexels(searchQuery.optimizedQuery, {
        perPage: Math.min(30, resultCount * 3),
        orientation: searchQuery.orientation as 'landscape' | 'portrait' | 'square' | undefined,
        color: searchQuery.color,
      })
    : Promise.resolve([] as ImageMetadata[]);
  
  const unsplashPromise = options.useUnsplash !== false
    ? searchUnsplash(searchQuery.optimizedQuery, {
        perPage: Math.min(30, resultCount * 3),
        orientation: searchQuery.orientation as 'landscape' | 'portrait' | 'squarish' | undefined,
        color: searchQuery.color,
        orderBy: 'relevant',
      })
    : Promise.resolve([] as ImageMetadata[]);
  
  const [pexelsImages, unsplashImages] = await Promise.all([
    pexelsPromise,
    unsplashPromise,
  ]);
  
  const allImages = [...pexelsImages, ...unsplashImages];
  
  onProgress({ stage: 'ranking', message: `AI正在筛选最匹配的${allImages.length}张图片...` });
  
  if (allImages.length === 0) {
    return {
      images: [],
      totalFound: 0,
      query: searchQuery,
      searchTime: 0,
      sources: {
        pexels: 0,
        unsplash: 0,
      },
    };
  }
  
  const startTime = Date.now();
  const similarityResult = await calculateSimilarity(
    searchQuery.optimizedQuery,
    allImages
  );
  
  onProgress({ stage: 'filtering', message: '正在过滤低质量和重复图片...' });
  
  let filteredImages = filterImages(similarityResult.images, {
    minSimilarity,
    minWidth,
    minHeight,
  });
  
  filteredImages = await deduplicateImages(filteredImages, 0.9);
  
  if (filteredImages.length > resultCount) {
    filteredImages = filteredImages.slice(0, resultCount);
  }
  
  const finalImages: ImageMetadata[] = filteredImages.map(img => {
    const { similarity, embedding, ...metadata } = img;
    return metadata;
  });
  
  onProgress({ stage: 'complete', message: `找到 ${finalImages.length} 张高质量图片` });
  
  return {
    images: finalImages,
    totalFound: allImages.length,
    query: searchQuery,
    searchTime: Date.now() - startTime,
    sources: {
      pexels: pexelsImages.length,
      unsplash: unsplashImages.length,
    },
  };
}
