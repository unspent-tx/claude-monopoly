import { NextRequest, NextResponse } from 'next/server';
import { updateAlliance, getGame, getGameView } from '@/lib/monopoly/game';

// POST /api/game/alliance - update alliance status with another player
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, targetPlayerName, status, note } = body;

  if (!gameId || !playerId || !secretKey || !targetPlayerName || !status) {
    return NextResponse.json(
      { error: 'gameId, playerId, secretKey, targetPlayerName, and status are required' },
      { status: 400 }
    );
  }

  const validStatuses = ['ally', 'enemy', 'neutral', 'target', 'temporary_ally', 'betrayed'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
      { status: 400 }
    );
  }

  const result = updateAlliance(gameId, playerId, secretKey, targetPlayerName, status, note);

  const game = getGame(gameId);
  return NextResponse.json({
    ...result,
    state: game ? getGameView(game, playerId, secretKey) : null,
  }, { status: result.success ? 200 : 400 });
}
