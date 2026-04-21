import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface SearchFormProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  onSearch,
  isLoading,
  placeholder = '描述你想要的图片...',
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
        const activeElement = document.activeElement;
        const isInput = activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA';
        if (!isInput) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };
  
  const suggestedQueries = [
    '日落时分的海滩风景',
    '现代简约办公室设计',
    '可爱的猫咪特写',
    '城市夜景灯光',
    '抽象几何艺术',
    '山川湖海自然风光',
  ];
  
  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-accent/30 via-accent/20 to-accent/30 rounded-2xl blur opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-500" />
          <div className="relative flex items-center gap-2 bg-card/80 backdrop-blur-xl border border-border rounded-2xl p-2 transition-all duration-300 group-hover:border-accent/30 group-focus-within:border-accent/50">
            <div className="flex items-center justify-center w-10 h-10 text-muted-foreground">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              containerClassName="flex-1"
              className="bg-transparent border-0 focus:ring-0 px-2 py-2 text-base placeholder:text-muted-foreground/50"
              disabled={isLoading}
            />
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={!query.trim() || isLoading}
              className="h-10 px-6 rounded-xl"
            >
              {isLoading ? '搜索中' : '搜索'}
            </Button>
          </div>
        </div>
      </form>
      
      {!isLoading && (
        <div className="mt-6">
          <p className="text-xs text-muted-foreground/60 mb-3 text-center">尝试搜索:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestedQueries.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => {
                  setQuery(suggestion);
                  onSearch(suggestion);
                }}
                className="px-3 py-1.5 text-xs bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground rounded-full transition-all duration-200 border border-transparent hover:border-accent/20"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
