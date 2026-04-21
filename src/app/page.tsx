'use client';

import { useState, useCallback } from 'react';
import { ImageMetadata, SearchResult } from '@/types';
import { SearchForm } from '@/components/SearchForm';
import { MasonryGrid } from '@/components/MasonryGrid';
import { SearchStatus } from '@/components/SearchStatus';
import { trackDownload } from '@/services/unsplash';

interface SearchState {
  stage: string;
  message: string;
}

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  const [searchState, setSearchState] = useState<SearchState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    setSearchState({ stage: 'parsing', message: 'AI正在理解您的搜索需求...' });

    try {
      const eventSource = new EventSource(
        `/api/search/stream?q=${encodeURIComponent(query)}`
      );

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'progress') {
            setSearchState({ stage: data.stage, message: data.message });
          } else if (data.type === 'complete') {
            setSearchResult(data.result);
            setIsLoading(false);
            setSearchState(null);
            eventSource.close();
          } else if (data.type === 'error') {
            setError(data.message || '搜索失败，请稍后重试');
            setIsLoading(false);
            setSearchState(null);
            eventSource.close();
          }
        } catch (e) {
          console.error('Failed to parse SSE message:', e);
        }
      };

      eventSource.onerror = () => {
        eventSource.close();
        performSearchFallback(query);
      };
    } catch (e) {
      performSearchFallback(query);
    }
  }, []);

  const performSearchFallback = async (query: string) => {
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || '搜索失败');
      }

      const result: SearchResult = await response.json();
      setSearchResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : '搜索失败，请稍后重试');
    } finally {
      setIsLoading(false);
      setSearchState(null);
    }
  };

  const handleDownload = useCallback(async (image: ImageMetadata) => {
    try {
      if (image.source === 'unsplash') {
        const photoId = image.id.replace('unsplash-', '');
        await fetch(`/api/download/unsplash/${photoId}`);
      }

      const link = document.createElement('a');
      link.href = image.downloadUrl;
      link.download = `image-${image.id}.jpg`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Download failed:', e);
      window.open(image.downloadUrl, '_blank');
    }
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center shadow-lg shadow-accent/20">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-base font-semibold text-foreground">Shot Hunter</h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">AI智能图片搜索</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-muted/50 text-xs text-muted-foreground">
                  <kbd className="font-mono text-[10px]">/</kbd>
                  <span>搜索</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`py-12 sm:py-16 transition-all duration-500 ${
            hasSearched ? 'py-6 sm:py-8' : ''
          }`}>
            {!hasSearched && (
              <div className="text-center mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                  用自然语言搜索
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent/70">高质量图片</span>
                </h2>
                <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                  AI智能理解您的需求，并行搜索 Pexels 和 Unsplash，
                  通过多模态 Embedding 计算图文相似度，为您筛选最匹配的结果
                </p>
              </div>
            )}

            <SearchForm onSearch={handleSearch} isLoading={isLoading} />
          </div>

          {error && (
            <div className="max-w-3xl mx-auto mb-8">
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-red-400">搜索出错</p>
                    <p className="text-sm text-red-300/70 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <SearchStatus
            result={searchResult}
            isLoading={isLoading}
            stage={searchState?.stage}
            message={searchState?.message}
          />

          <div className="pb-20">
            <MasonryGrid
              images={searchResult?.images || []}
              isLoading={isLoading}
              onDownload={handleDownload}
            />

            {!hasSearched && !isLoading && (
              <div className="mt-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    {
                      icon: (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      ),
                      title: '智能理解',
                      description: 'AI 自动解析您的自然语言描述，提取关键词和搜索意图',
                    },
                    {
                      icon: (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      ),
                      title: '并行搜索',
                      description: '同时调用 Pexels 和 Unsplash API，获取更丰富的图片资源',
                    },
                    {
                      icon: (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      ),
                      title: '智能筛选',
                      description: '使用多模态 Embedding 计算图文相似度，自动过滤低质量和重复图片',
                    },
                  ].map((feature, index) => (
                    <div
                      key={index}
                      className="group bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-6 hover:border-accent/30 transition-all duration-300"
                    >
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-4 group-hover:bg-accent/15 transition-colors">
                        {feature.icon}
                      </div>
                      <h3 className="text-base font-semibold text-foreground mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <footer className="border-t border-border/50 py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-muted-foreground">
                Powered by AI · Images from Pexels & Unsplash
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://www.pexels.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Pexels
                </a>
                <a
                  href="https://unsplash.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Unsplash
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
