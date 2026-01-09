import { NextRequest, NextResponse } from 'next/server';
import { createGame, listGames, getGame, getGameView } from '@/lib/monopoly/game';

export async function GET(request: NextRequest) {
  const gameId = request.nextUrl.searchParams.get('id');
  const playerId = request.nextUrl.searchParams.get('playerId');
  const secretKey = request.nextUrl.searchParams.get('secretKey');

  if (gameId) {
    const game = getGame(gameId);
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    }
    return NextResponse.json(getGameView(game, playerId || undefined, secretKey || undefined));
  }

  const games = listGames().map(g => ({
    id: g.id,
    phase: g.phase,
    playerCount: g.players.length,
    players: g.players.map(p => p.name),
  }));

  return NextResponse.json({ games });
}

export async function POST() {
  const { game, adminKey } = createGame();
  return NextResponse.json({
    success: true,
    gameId: game.id,
    adminKey,
    boardUrl: `/board?id=${game.id}&adminKey=${adminKey}`,
  });
}
