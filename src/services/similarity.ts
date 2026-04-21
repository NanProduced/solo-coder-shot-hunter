import { ImageMetadata, ImageWithSimilarity } from '@/types';
import { createEmbedding, cosineSimilarity } from '@/lib/openai';

export interface SimilarityResult {
  images: ImageWithSimilarity[];
  queryEmbedding: number[];
}

export async function calculateSimilarity(
  query: string,
  images: ImageMetadata[]
): Promise<SimilarityResult> {
  if (images.length === 0) {
    return {
      images: [],
      queryEmbedding: [],
    };
  }
  
  const queryEmbedding = await createEmbedding(query);
  
  const imagesWithSimilarity: ImageWithSimilarity[] = [];
  
  for (const image of images) {
    const imageText = buildImageTextForEmbedding(image);
    const imageEmbedding = await createEmbedding(imageText);
    
    const similarity = cosineSimilarity(queryEmbedding, imageEmbedding);
    
    imagesWithSimilarity.push({
      ...image,
      similarity,
      embedding: imageEmbedding,
    });
  }
  
  imagesWithSimilarity.sort((a, b) => b.similarity - a.similarity);
  
  return {
    images: imagesWithSimilarity,
    queryEmbedding,
  };
}

function buildImageTextForEmbedding(image: ImageMetadata): string {
  const parts: string[] = [];
  
  if (image.title) {
    parts.push(image.title);
  }
  
  if (image.description) {
    parts.push(image.description);
  }
  
  if (image.tags && image.tags.length > 0) {
    parts.push(image.tags.join(', '));
  }
  
  if (image.author && image.author.name) {
    parts.push(`by ${image.author.name}`);
  }
  
  parts.push(`from ${image.source}`);
  
  if (image.aspectRatio > 1.5) {
    parts.push('landscape wide format');
  } else if (image.aspectRatio < 0.75) {
    parts.push('portrait tall format');
  } else {
    parts.push('square balanced format');
  }
  
  return parts.join('. ');
}

export async function deduplicateImages(
  images: ImageWithSimilarity[],
  threshold: number = 0.92
): Promise<ImageWithSimilarity[]> {
  if (images.length < 2) {
    return images;
  }
  
  const deduplicated: ImageWithSimilarity[] = [];
  const visitedIndices = new Set<number>();
  
  for (let i = 0; i < images.length; i++) {
    if (visitedIndices.has(i)) continue;
    
    const imageA = images[i];
    deduplicated.push(imageA);
    visitedIndices.add(i);
    
    for (let j = i + 1; j < images.length; j++) {
      if (visitedIndices.has(j)) continue;
      
      const imageB = images[j];
      
      if (imageA.id === imageB.id) {
        visitedIndices.add(j);
        continue;
      }
      
      if (imageA.url === imageB.url) {
        visitedIndices.add(j);
        continue;
      }
      
      if (imageA.embedding && imageB.embedding) {
        const similarity = cosineSimilarity(imageA.embedding, imageB.embedding);
        if (similarity >= threshold) {
          visitedIndices.add(j);
        }
      }
      
      const contentSimilarity = calculateContentSimilarity(imageA, imageB);
      if (contentSimilarity >= threshold) {
        visitedIndices.add(j);
      }
    }
  }
  
  return deduplicated.sort((a, b) => b.similarity - a.similarity);
}

function calculateContentSimilarity(
  imageA: ImageWithSimilarity,
  imageB: ImageWithSimilarity
): number {
  let score = 0;
  let totalWeight = 0;
  
  const titleA = (imageA.title || '').toLowerCase();
  const titleB = (imageB.title || '').toLowerCase();
  const titleSimilarity = calculateStringSimilarity(titleA, titleB);
  score += titleSimilarity * 0.3;
  totalWeight += 0.3;
  
  const tagsA = (imageA.tags || []).map(t => t.toLowerCase());
  const tagsB = (imageB.tags || []).map(t => t.toLowerCase());
  const commonTags = tagsA.filter(tag => tagsB.includes(tag));
  const allTags = [...new Set([...tagsA, ...tagsB])];
  const tagSimilarity = allTags.length > 0 ? commonTags.length / allTags.length : 0;
  score += tagSimilarity * 0.4;
  totalWeight += 0.4;
  
  if (imageA.aspectRatio && imageB.aspectRatio) {
    const ratioDiff = Math.abs(imageA.aspectRatio - imageB.aspectRatio);
    const maxRatio = Math.max(imageA.aspectRatio, imageB.aspectRatio);
    const ratioSimilarity = 1 - (ratioDiff / maxRatio);
    score += Math.max(0, ratioSimilarity) * 0.2;
    totalWeight += 0.2;
  }
  
  if (imageA.author?.name && imageB.author?.name) {
    if (imageA.author.name === imageB.author.name) {
      score += 0.1;
    }
    totalWeight += 0.1;
  }
  
  return totalWeight > 0 ? score / totalWeight : 0;
}

function calculateStringSimilarity(strA: string, strB: string): number {
  if (!strA || !strB) return 0;
  if (strA === strB) return 1;
  
  const setA = new Set(strA.split(/\s+/));
  const setB = new Set(strB.split(/\s+/));
  
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
}

export interface FilterOptions {
  minSimilarity?: number;
  minWidth?: number;
  minHeight?: number;
  maxResults?: number;
}

export function filterImages(
  images: ImageWithSimilarity[],
  options: FilterOptions
): ImageWithSimilarity[] {
  let filtered = [...images];
  
  if (options.minSimilarity !== undefined) {
    filtered = filtered.filter(img => img.similarity >= options.minSimilarity!);
  }
  
  if (options.minWidth !== undefined) {
    filtered = filtered.filter(img => img.width >= options.minWidth!);
  }
  
  if (options.minHeight !== undefined) {
    filtered = filtered.filter(img => img.height >= options.minHeight!);
  }
  
  if (options.maxResults !== undefined && filtered.length > options.maxResults) {
    filtered = filtered.slice(0, options.maxResults);
  }
  
  return filtered;
}
