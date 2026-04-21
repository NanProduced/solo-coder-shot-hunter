import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className = '',
  ...props
}) => {
  const baseStyles = 'animate-pulse bg-muted';
  
  const variantStyles = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };
  
  const style: React.CSSProperties = {
    ...props.style,
    width: width ?? (variant === 'text' ? '100%' : undefined),
    height: height ?? (variant === 'circular' ? '40px' : variant === 'text' ? '16px' : undefined),
  };
  
  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
      style={style}
      {...props}
    />
  );
};

interface ImageSkeletonProps {
  aspectRatio?: number;
  className?: string;
}

export const ImageSkeleton: React.FC<ImageSkeletonProps> = ({
  aspectRatio = 1.5,
  className = '',
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-xl ${className}`}
      style={{ aspectRatio: aspectRatio.toString() }}
    >
      <div className="absolute inset-0 bg-muted animate-pulse" />
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
    </div>
  );
};

interface SearchSkeletonProps {
  count?: number;
}

export const SearchSkeleton: React.FC<SearchSkeletonProps> = ({ count = 6 }) => {
  const skeletons = Array.from({ length: count }, (_, i) => ({
    id: i,
    aspectRatio: [1.5, 0.8, 1.2, 0.9, 1.8, 1][i % 6],
  }));
  
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
      {skeletons.map((skeleton) => (
        <div key={skeleton.id} className="break-inside-avoid mb-4">
          <ImageSkeleton aspectRatio={skeleton.aspectRatio} />
          <div className="mt-3 space-y-2 px-1">
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </div>
        </div>
      ))}
    </div>
  );
};
