import { LLMConfig, EmbeddingConfig, SearchConfig } from '@/types';

export function getLLMConfig(): LLMConfig {
  return {
    baseUrl: process.env.TEXT_LLM_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.TEXT_LLM_API_KEY || '',
    model: process.env.TEXT_LLM_MODEL || 'gpt-4o',
  };
}

export function getEmbeddingConfig(): EmbeddingConfig {
  return {
    baseUrl: process.env.EMBEDDING_BASE_URL || 'https://api.openai.com/v1',
    apiKey: process.env.EMBEDDING_API_KEY || '',
    model: process.env.EMBEDDING_MODEL || 'text-embedding-3-large',
    dimension: 1536,
  };
}

export function getSearchConfig(): SearchConfig {
  return {
    similarityThreshold: parseFloat(process.env.SIMILARITY_THRESHOLD || '0.75'),
    minWidth: parseInt(process.env.MIN_WIDTH || '1280', 10),
    minHeight: parseInt(process.env.MIN_HEIGHT || '720', 10),
    resultCount: parseInt(process.env.RESULT_COUNT || '8', 10),
  };
}

export function getPexelsApiKey(): string {
  return process.env.PEXELS_API_KEY || '';
}

export function getUnsplashAccessKey(): string {
  return process.env.UNSPLASH_ACCESS_KEY || '';
}

export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!getPexelsApiKey() && !getUnsplashAccessKey()) {
    errors.push('至少需要配置 PEXELS_API_KEY 或 UNSPLASH_ACCESS_KEY');
  }
  
  if (!getLLMConfig().apiKey) {
    errors.push('TEXT_LLM_API_KEY 未配置');
  }
  
  if (!getEmbeddingConfig().apiKey) {
    errors.push('EMBEDDING_API_KEY 未配置');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
