import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'accent';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-medium rounded-md transition-colors';
  
  const variantStyles = {
    default: 'bg-muted text-muted-foreground',
    secondary: 'bg-accent/10 text-accent',
    outline: 'border border-border text-muted-foreground bg-transparent',
    accent: 'bg-accent text-accent-foreground',
  };
  
  return (
    <span className={`${baseStyles} ${variantStyles[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

interface SourceBadgeProps {
  source: 'pexels' | 'unsplash';
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ source }) => {
  const configs = {
    pexels: {
      bg: 'bg-emerald-500/15',
      text: 'text-emerald-400',
      label: 'Pexels',
    },
    unsplash: {
      bg: 'bg-orange-500/15',
      text: 'text-orange-400',
      label: 'Unsplash',
    },
  };
  
  const config = configs[source];
  
  return (
    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
};
