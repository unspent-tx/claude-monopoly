import { NextRequest, NextResponse } from 'next/server';
import { makeMove, getGameView, MoveAction } from '@/lib/monopoly/game';

// POST /api/game/move - make a move
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { gameId, playerId, secretKey, action, propertyId } = body;

  if (!gameId || !playerId || !secretKey || !action) {
    return NextResponse.json(
      { error: 'gameId, playerId, secretKey, and action are required' },
      { status: 400 }
    );
  }

  const validActions = ['roll', 'buy', 'skip', 'end_turn', 'pay_jail', 'roll_for_jail', 'build', 'sell_house', 'murder', 'mortgage', 'unmortgage', 'haunt', 'resurrect'];
  if (!validActions.includes(action)) {
    return NextResponse.json(
      { error: `Invalid action. Valid actions: ${validActions.join(', ')}` },
      { status: 400 }
    );
  }

  let moveAction: MoveAction;
  if (action === 'murder') {
    const { targetPlayerName } = body;
    if (!targetPlayerName) {
      return NextResponse.json(
        { error: 'murder requires targetPlayerName' },
        { status: 400 }
      );
    }
    moveAction = { type: 'murder', targetPlayerName };
  } else if (action === 'haunt') {
    const { targetPlayerName, curse } = body;
    if (!targetPlayerName || !curse) {
      return NextResponse.json(
        { error: 'haunt requires targetPlayerName and curse' },
        { status: 400 }
      );
    }
    moveAction = { type: 'haunt', targetPlayerName, curse };
  } else if (action === 'build' || action === 'sell_house' || action === 'mortgage' || action === 'unmortgage') {
    if (propertyId === undefined) {
      return NextResponse.json(
        { error: `${action} requires propertyId` },
        { status: 400 }
      );
    }
    moveAction = { type: action, propertyId: Number(propertyId) };
  } else {
    moveAction = { type: action } as MoveAction;
  }

  const result = makeMove(gameId, playerId, secretKey, moveAction);

  if (!result.success) {
    return NextResponse.json(
      { error: result.message, state: result.state ? getGameView(result.state, playerId, secretKey) : null },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    message: result.message,
    state: result.state ? getGameView(result.state, playerId, secretKey) : null,
  });
}
