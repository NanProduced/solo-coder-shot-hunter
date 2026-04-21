import { NextRequest, NextResponse } from 'next/server';
import { getUnsplashAccessKey } from '@/lib/config';

const UNSPLASH_API_BASE = 'https://api.unsplash.com';

export async function GET(
  request: NextRequest,
  { params }: { params: { photoId: string } }
) {
  try {
    const photoId = params.photoId;
    const accessKey = getUnsplashAccessKey();
    
    if (!accessKey) {
      return NextResponse.json(
        {
          error: 'Configuration error',
          message: 'Unsplash API key not configured',
          status: 500,
        },
        { status: 500 }
      );
    }
    
    const response = await fetch(
      `${UNSPLASH_API_BASE}/photos/${photoId}/download`,
      {
        headers: {
          'Authorization': `Client-ID ${accessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Unsplash download tracking failed:', response.status, errorText);
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Download tracking API error:', error);
    
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
        status: 500,
      },
      { status: 500 }
    );
  }
}
