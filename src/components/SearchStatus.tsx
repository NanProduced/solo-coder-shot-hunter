import React from 'react';
import { SearchResult } from '@/types';
import { Badge, SourceBadge } from './ui/Badge';

interface SearchStatusProps {
  result: SearchResult | null;
  isLoading: boolean;
  stage?: string;
  message?: string;
}

const stageMessages: Record<string, { icon: string; label: string }> = {
  parsing: {
    icon: '🧠',
    label: 'AI正在理解您的需求',
  },
  searching: {
    icon: '🔍',
    label: '正在搜索图片',
  },
  ranking: {
    icon: '📊',
    label: 'AI正在筛选最优结果',
  },
  filtering: {
    icon: '⚡',
    label: '过滤低质量和重复图片',
  },
  complete: {
    icon: '✅',
    label: '搜索完成',
  },
};

export const SearchStatus: React.FC<SearchStatusProps> = ({
  result,
  isLoading,
  stage,
  message,
}) => {
  if (!isLoading && !result) {
    return null;
  }
  
  if (isLoading) {
    const stageInfo = stage ? stageMessages[stage] : null;
    
    return (
      <div className="w-full max-w-3xl mx-auto mb-8">
        <div className="flex items-center justify-center gap-4 bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            {stageInfo && (
              <span className="text-2xl">{stageInfo.icon}</span>
            )}
            <div>
              <p className="text-sm font-medium text-foreground">
                {message || stageInfo?.label || '搜索中...'}
              </p>
              {stage && stage !== 'complete' && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  请稍候，这可能需要几秒钟
                </p>
              )}
            </div>
          </div>
          <div className="ml-auto">
            <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          </div>
        </div>
      </div>
    );
  }
  
  if (result) {
    return (
      <div className="w-full max-w-3xl mx-auto mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/15 flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                找到 <span className="text-accent font-semibold">{result.images.length}</span> 张高质量图片
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                从 {result.totalFound} 张图片中筛选 · 耗时 {result.searchTime}ms
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {result.sources.pexels > 0 && (
              <div className="flex items-center gap-1.5">
                <SourceBadge source="pexels" />
                <span className="text-xs text-muted-foreground">{result.sources.pexels}</span>
              </div>
            )}
            {result.sources.unsplash > 0 && (
              <div className="flex items-center gap-1.5">
                <SourceBadge source="unsplash" />
                <span className="text-xs text-muted-foreground">{result.sources.unsplash}</span>
              </div>
            )}
          </div>
        </div>
        
        {result.query.keywords.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">搜索关键词:</span>
            <Badge variant="secondary">{result.query.optimizedQuery}</Badge>
            {result.query.style && (
              <Badge variant="outline">{result.query.style}</Badge>
            )}
            {result.query.orientation && (
              <Badge variant="outline">
                {result.query.orientation === 'landscape' ? '横版' : 
                 result.query.orientation === 'portrait' ? '竖版' : '方形'}
              </Badge>
            )}
          </div>
        )}
      </div>
    );
  }
  
  return null;
};
