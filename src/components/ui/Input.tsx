import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  leftIcon,
  rightIcon,
  containerClassName = '',
  className = '',
  ...props
}) => {
  return (
    <div className={`relative ${containerClassName}`}>
      {leftIcon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
          {leftIcon}
        </div>
      )}
      <input
        className={`w-full bg-input text-foreground rounded-lg px-4 py-3 text-sm placeholder:text-muted-foreground/60 border border-transparent focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all duration-200 ${
          leftIcon ? 'pl-10' : ''
        } ${rightIcon ? 'pr-10' : ''} ${className}`}
        {...props}
      />
      {rightIcon && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
          {rightIcon}
        </div>
      )}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  containerClassName = '',
  className = '',
  ...props
}) => {
  return (
    <div className={`relative ${containerClassName}`}>
      <textarea
        className={`w-full bg-input text-foreground rounded-lg px-4 py-3 text-sm placeholder:text-muted-foreground/60 border border-transparent focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all duration-200 resize-none ${className}`}
        {...props}
      />
    </div>
  );
};
