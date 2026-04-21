import React from 'react';
import { ImageMetadata } from '@/types';
import { ImageCard } from './ImageCard';
import { SearchSkeleton } from './ui/Skeleton';

interface MasonryGridProps {
  images: ImageMetadata[];
  isLoading: boolean;
  onDownload?: (image: ImageMetadata) => void;
}

export const MasonryGrid: React.FC<MasonryGridProps> = ({
  images,
  isLoading,
  onDownload,
}) => {
  if (isLoading) {
    return (
      <div className="w-full animate-fade-in">
        <SearchSkeleton count={8} />
      </div>
    );
  }
  
  if (images.length === 0) {
    return (
      <div className="w-full">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
            <svg className="w-10 h-10 text-muted-foreground/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">没有找到图片</h3>
          <p className="text-muted-foreground text-sm max-w-md">
            尝试使用不同的关键词，或者检查你的配置是否正确。
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="w-full animate-fade-in">
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
        {images.map((image, index) => (
          <ImageCard
            key={image.id}
            image={image}
            onDownload={onDownload}
            priority={index < 4}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};
