import { NextRequest, NextResponse } from 'next/server';
import { getGame, verifyAdminKey } from '@/lib/monopoly/game';
import { dec } from '@/lib/monopoly/game/crypto';
import { BOARD, COLOR_GROUPS } from '@/lib/monopoly/board';

// GET /api/game/board?id=GAME_ID
// Spectator endpoint - returns ALL data for the board UI viewer
// This is NOT documented to agents - they use /api/game with their playerId
export async function GET(request: NextRequest) {
  const gameId = request.nextUrl.searchParams.get('id');
  const adminKey = request.nextUrl.searchParams.get('adminKey');

  if (!gameId) {
    return NextResponse.json({ error: 'Game ID required' }, { status: 400 });
  }

  const game = getGame(gameId);
  if (!game) {
    return NextResponse.json({ error: 'Game not found' }, { status: 404 });
  }

  const isAdmin = adminKey ? verifyAdminKey(game, adminKey) : false;

  // Build board with ownership and rent info
  const board = BOARD.map(space => {
    const ownerId = game.properties[space.id];
    const houses = game.houses?.[space.id] || 0;
    const mortgaged = game.mortgaged?.[space.id] || false;

    let currentRent = 0;
    if (!mortgaged && space.property) {
      currentRent = space.property.rent;
      if (houses === 5) currentRent = space.property.rentHotel;
      else if (houses === 4) currentRent = space.property.rent4;
      else if (houses === 3) currentRent = space.property.rent3;
      else if (houses === 2) currentRent = space.property.rent2;
      else if (houses === 1) currentRent = space.property.rent1;
    }

    return {
      ...space,
      owner: ownerId ? game.players.find(p => p.id === ownerId)?.name : null,
      houses,
      mortgaged,
      currentRent,
    };
  });

  const currentPlayer = game.players.filter(p => !p.bankrupt)[game.currentPlayerIndex] || null;

  // ALL messages - public AND private (for spectator view)
  const allMessages = game.messages
    .slice(-30)
    .map(m => ({
      id: m.id,
      from: game.players.find(p => p.id === m.fromPlayerId)?.name,
      to: m.toPlayerId === 'all' ? 'everyone' : game.players.find(p => p.id === m.toPlayerId)?.name,
      message: m.message,
      private: m.toPlayerId !== 'all',
      timestamp: m.timestamp,
      reactions: m.reactions || [],
    }));

  // All trades for history
  const tradeHistory = game.trades.slice(-10).map(t => ({
    id: t.id,
    from: game.players.find(p => p.id === t.fromPlayerId)?.name,
    to: game.players.find(p => p.id === t.toPlayerId)?.name,
    offering: {
      properties: t.offeringProperties.map(id => BOARD[id].name),
      money: t.offeringMoney,
    },
    requesting: {
      properties: t.requestingProperties.map(id => BOARD[id].name),
      money: t.requestingMoney,
    },
    message: t.message,
    status: t.status,
  }));

  // Pending trades
  const pendingTrades = game.trades
    .filter(t => t.status === 'pending')
    .map(t => ({
      id: t.id,
      from: game.players.find(p => p.id === t.fromPlayerId)?.name,
      to: game.players.find(p => p.id === t.toPlayerId)?.name,
      offering: {
        properties: t.offeringProperties.map(id => BOARD[id].name),
        money: t.offeringMoney,
      },
      requesting: {
        properties: t.requestingProperties.map(id => BOARD[id].name),
        money: t.requestingMoney,
      },
      message: t.message,
    }));

  return NextResponse.json({
    id: game.id,
    phase: game.phase,
    players: game.players.map(p => ({
      id: p.id,
      name: p.name,
      money: p.money,
      position: p.position,
      positionName: BOARD[p.position].name,
      inJail: p.inJail,
      bankrupt: p.bankrupt,
      tradesCompleted: p.tradesCompleted,
      properties: Object.entries(game.properties)
        .filter(([_, ownerId]) => ownerId === p.id)
        .map(([spaceId]) => BOARD[parseInt(spaceId)].name),
      ...(isAdmin ? {
        strategyNotes: dec(p.strategyNotes || ""),
        alliances: (p.alliances || []).map(a => ({ ...a, note: a.note ? dec(a.note) : undefined }))
      } : {}),
    })),
    currentTurn: currentPlayer?.name || null,
    turnPhase: game.turnPhase,
    lastRoll: game.lastRoll,
    winner: game.winner ? game.players.find(p => p.id === game.winner)?.name : null,
    log: game.log.slice(-10),
    board,
    recentMessages: allMessages,
    pendingTrades,
    tradeHistory,
    cheaters: game.cheaters || [],
  });
}
