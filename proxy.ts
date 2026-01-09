import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  // Only track /api/game/* calls (but not the log endpoint itself)
  if (request.nextUrl.pathname.startsWith('/api/game') &&
      !request.nextUrl.pathname.includes('/api-log')) {

    const timestamp = new Date().toISOString();
    const path = request.nextUrl.pathname;

    // Only extract player name from body for POST requests
    let playerName = null;
    if (request.method === 'POST') {
      try {
        const body = await request.clone().json();
        // Get playerId, then we'll resolve the name server-side
        playerName = body.playerId || null;
      } catch {
        playerName = null;
      }
    } else {
      // GET requests - get from query params
      playerName = request.nextUrl.searchParams.get('playerId');
    }

    // Minimal log entry - just endpoint and player
    const logEntry = {
      timestamp,
      path,
      playerId: playerName,
    };

    // Send to our logging endpoint (fire and forget)
    fetch(new URL('/api/game/api-log', request.url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logEntry),
    }).catch(() => {}); // Ignore errors
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/api/game/:path*',
};
