import { NextRequest, NextResponse } from 'next/server';
import { joinGame, getGame, getGameView } from '@/lib/monopoly/game';

// POST /api/game/join - join a game
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerName } = body;

  if (!gameId || !playerName) {
    return NextResponse.json(
      { error: 'gameId and playerName are required' },
      { status: 400 }
    );
  }

  const result = joinGame(gameId, playerName);

  if (!result.success) {
    return NextResponse.json({ error: result.message }, { status: 400 });
  }

  const game = getGame(gameId)!;
  return NextResponse.json({
    success: true,
    playerId: result.playerId,
    secretKey: result.secretKey,
    message: result.message,
    state: getGameView(game, result.playerId, result.secretKey),
  });
}
