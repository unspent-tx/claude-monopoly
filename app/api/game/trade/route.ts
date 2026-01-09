import { NextRequest, NextResponse } from 'next/server';
import { proposeTrade, respondToTrade, getGame, getGameView } from '@/lib/monopoly/game';

// POST /api/game/trade - propose or respond to a trade
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, action } = body;

  if (!gameId || !playerId || !secretKey || !action) {
    return NextResponse.json(
      { error: 'gameId, playerId, secretKey, and action are required' },
      { status: 400 }
    );
  }

  if (action === 'propose') {
    const { toPlayerName, offeringProperties, requestingProperties, offeringMoney, requestingMoney, message } = body;

    if (!toPlayerName) {
      return NextResponse.json({ error: 'toPlayerName is required' }, { status: 400 });
    }

    const result = proposeTrade(gameId, playerId, secretKey, {
      toPlayerName,
      offeringProperties: offeringProperties || [],
      requestingProperties: requestingProperties || [],
      offeringMoney: offeringMoney || 0,
      requestingMoney: requestingMoney || 0,
      message: message || 'Let\'s make a deal!',
    });

    const game = getGame(gameId);
    return NextResponse.json({
      ...result,
      state: game ? getGameView(game, playerId, secretKey) : null,
    }, { status: result.success ? 200 : 400 });
  }

  if (action === 'accept' || action === 'reject') {
    const { tradeId, counterMessage } = body;

    if (!tradeId) {
      return NextResponse.json({ error: 'tradeId is required' }, { status: 400 });
    }

    const result = respondToTrade(gameId, playerId, secretKey, tradeId, action === 'accept', counterMessage);

    const game = getGame(gameId);
    return NextResponse.json({
      ...result,
      state: game ? getGameView(game, playerId, secretKey) : null,
    }, { status: result.success ? 200 : 400 });
  }

  return NextResponse.json({ error: 'Invalid action. Use: propose, accept, reject' }, { status: 400 });
}
