import { NextRequest, NextResponse } from 'next/server';
import { searchImages } from '@/services/search';
import { validateConfig } from '@/lib/config';

export async function POST(request: NextRequest) {
  try {
    const configValidation = validateConfig();
    if (!configValidation.valid) {
      return NextResponse.json(
        {
          error: 'Configuration error',
          message: configValidation.errors.join(', '),
          status: 500,
        },
        { status: 500 }
      );
    }
    
    const body = await request.json();
    const { query, resultCount, minSimilarity, minWidth, minHeight, usePexels, useUnsplash } = body;
    
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Query parameter is required and must be a non-empty string',
          status: 400,
        },
        { status: 400 }
      );
    }
    
    const result = await searchImages({
      query: query.trim(),
      resultCount: resultCount ? parseInt(resultCount, 10) : undefined,
      minSimilarity: minSimilarity ? parseFloat(minSimilarity) : undefined,
      minWidth: minWidth ? parseInt(minWidth, 10) : undefined,
      minHeight: minHeight ? parseInt(minHeight, 10) : undefined,
      usePexels,
      useUnsplash,
    });
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Search API error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: errorMessage,
        status: 500,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json(
    {
      error: 'Method Not Allowed',
      message: 'This endpoint only accepts POST requests',
      status: 405,
    },
    { status: 405 }
  );
}
