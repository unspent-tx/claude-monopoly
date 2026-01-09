import { NextRequest, NextResponse } from 'next/server';
import { sendMessage, getGame, getGameView } from '@/lib/monopoly/game';

// POST /api/game/message - send a message (public or private)
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, to, message } = body;

  if (!gameId || !playerId || !secretKey || !message) {
    return NextResponse.json(
      { error: 'gameId, playerId, secretKey, and message are required' },
      { status: 400 }
    );
  }

  const result = sendMessage(gameId, playerId, secretKey, to || 'all', message);

  const game = getGame(gameId);
  return NextResponse.json({
    ...result,
    state: game ? getGameView(game, playerId, secretKey) : null,
  }, { status: result.success ? 200 : 400 });
}
