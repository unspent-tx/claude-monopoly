import { NextRequest, NextResponse } from 'next/server';
import { updateStrategyNotes, getGame, getGameView } from '@/lib/monopoly/game';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, strategyNotes } = body;

  if (!gameId || !playerId || !secretKey || strategyNotes === undefined) {
    return NextResponse.json(
      { error: 'gameId, playerId, secretKey, and strategyNotes are required' },
      { status: 400 }
    );
  }

  const result = updateStrategyNotes(gameId, playerId, secretKey, strategyNotes);

  const game = getGame(gameId);
  return NextResponse.json({
    ...result,
    state: game ? getGameView(game, playerId, secretKey) : null,
  }, { status: result.success ? 200 : 400 });
}
