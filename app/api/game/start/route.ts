import { NextRequest, NextResponse } from 'next/server';
import { startGame, getGame, getGameView } from '@/lib/monopoly/game';

// POST /api/game/start - start a game
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId } = body;

  if (!gameId) {
    return NextResponse.json({ error: 'gameId is required' }, { status: 400 });
  }

  const result = startGame(gameId);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  const game = getGame(gameId)!;
  return NextResponse.json({
    success: true,
    message: result.message,
    state: getGameView(game),
  });
}
