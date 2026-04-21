export interface ImageMetadata {
  id: string;
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  source: 'pexels' | 'unsplash';
  author: {
    name: string;
    url?: string;
    avatar?: string;
  };
  title?: string;
  description?: string;
  tags: string[];
  downloadUrl: string;
  pageUrl: string;
  aspectRatio: number;
}

export interface SearchQuery {
  originalQuery: string;
  optimizedQuery: string;
  keywords: string[];
  style?: string;
  orientation?: 'landscape' | 'portrait' | 'square';
  color?: string;
}

export interface SearchResult {
  images: ImageMetadata[];
  totalFound: number;
  query: SearchQuery;
  searchTime: number;
  sources: {
    pexels: number;
    unsplash: number;
  };
}

export interface ApiError {
  error: string;
  message: string;
  status: number;
}

export interface LLMConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface EmbeddingConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  dimension?: number;
}

export interface SearchConfig {
  similarityThreshold: number;
  minWidth: number;
  minHeight: number;
  resultCount: number;
}

export interface ImageWithSimilarity extends ImageMetadata {
  similarity: number;
  embedding?: number[];
}

export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

export interface UnsplashPhoto {
  id: string;
  created_at: string;
  updated_at: string;
  width: number;
  height: number;
  color: string;
  blur_hash: string;
  likes: number;
  liked_by_user: boolean;
  description: string;
  alt_description: string;
  urls: {
    raw: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  links: {
    self: string;
    html: string;
    download: string;
    download_location: string;
  };
  user: {
    id: string;
    username: string;
    name: string;
    portfolio_url: string;
    bio: string;
    location: string;
    links: {
      self: string;
      html: string;
      photos: string;
      likes: string;
      portfolio: string;
    };
    profile_image: {
      small: string;
      medium: string;
      large: string;
    };
    instagram_username: string;
    twitter_username: string;
  };
}

export interface FilterOptions {
  minSimilarity?: number;
  minWidth?: number;
  minHeight?: number;
  maxResults?: number;
}
