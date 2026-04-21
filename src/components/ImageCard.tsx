import React, { useState } from 'react';
import Image from 'next/image';
import { ImageMetadata } from '@/types';
import { SourceBadge } from './ui/Badge';
import { Button } from './ui/Button';

interface ImageCardProps {
  image: ImageMetadata;
  onDownload?: (image: ImageMetadata) => void;
  priority?: boolean;
  index?: number;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  image,
  onDownload,
  priority = false,
  index = 0,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  
  const handleDownload = () => {
    onDownload?.(image);
  };
  
  const handleOpenSource = () => {
    window.open(image.pageUrl, '_blank');
  };
  
  return (
    <div
      className="group relative break-inside-avoid mb-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="relative overflow-hidden rounded-xl bg-muted/50 border border-border group-hover:border-accent/30 transition-all duration-300"
        style={{
          animationDelay: `${index * 50}ms`,
        }}
      >
        <div className="relative" style={{ aspectRatio: image.aspectRatio.toString() }}>
          {!isImageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            </div>
          )}
          <img
            src={image.thumbnailUrl}
            alt={image.title || 'Image'}
            className={`w-full h-full object-cover transition-all duration-500 ${
              isHovered ? 'scale-105' : ''
            } ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
            loading={priority ? 'eager' : 'lazy'}
            onLoad={() => setIsImageLoaded(true)}
          />
          
          <div
            className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          />
          
          <div
            className={`absolute top-3 right-3 transition-all duration-300 ${
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
            }`}
          >
            <SourceBadge source={image.source} />
          </div>
          
          <div
            className={`absolute bottom-0 left-0 right-0 p-4 transition-all duration-300 ${
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">
                  {image.title || 'Untitled'}
                </p>
                <p className="text-white/70 text-xs mt-0.5 truncate">
                  by {image.author.name}
                </p>
                <p className="text-white/50 text-xs mt-1">
                  {image.width} × {image.height}
                </p>
              </div>
              
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleOpenSource}
                  className="bg-white/10 hover:bg-white/20 text-white border-0 p-2 h-9 w-9"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </Button>
                
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleDownload}
                  className="bg-accent hover:bg-accent/90 text-white h-9"
                >
                  <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  下载
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
