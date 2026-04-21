import { NextRequest, NextResponse } from 'next/server';
import { searchWithProgress } from '@/services/search';
import { validateConfig } from '@/lib/config';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        {
          error: 'Bad Request',
          message: 'Query parameter is required',
          status: 400,
        },
        { status: 400 }
      );
    }
    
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
    
    const encoder = new TextEncoder();
    let controller: AbortController | null = null;
    
    const stream = new ReadableStream({
      start(controller) {
        const streamController = controller;
        
        (async () => {
          try {
            const result = await searchWithProgress(
              { query: query.trim() },
              (progress) => {
                streamController.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({
                      type: 'progress',
                      stage: progress.stage,
                      message: progress.message,
                    })}\n\n`
                  )
                );
              }
            );
            
            streamController.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: 'complete',
                  result,
                })}\n\n`
              )
            );
            
            streamController.close();
          } catch (error) {
            console.error('Stream search error:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            
            streamController.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: 'error',
                  message: errorMessage,
                })}\n\n`
              )
            );
            
            streamController.close();
          }
        })();
      },
      
      cancel() {
        if (controller) {
          controller.abort();
        }
      },
    });
    
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('Search stream API error:', error);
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
