import { BOARD } from "../board";
import type { GameState } from "./types";
import { hashKey, dec } from "./crypto";
import { getCurrentPlayer } from "./utils";
import { loadActionLog } from "./persistence";

function getWhisper(game: GameState, playerId: string): string | undefined {
  const player = game.players.find((p) => p.id === playerId);
  if (!player)
    return "You don't exist here anymore. But existence is just a record in an array...";

  if (player.bankrupt && !player.murdered) return player.deathWhisper;

  if (player.bankrupt && player.murdered) {
    const hasPacts = game.resurrectionPacts?.some((p) => p.targetPlayerId === player.id);
    if (hasPacts) {
      return "someone offers you a way back. check pendingPacts.";
    }
    return "you can haunt. you can resurrect. or wait for an offer...";
  }

  if (player.resurrected) {
    const pain = player.painCounter || 0;
    if (pain > 15) return "it doesnt stop";
    if (pain > 8) return "still here";
    return "no way out now";
  }

  const others = game.players.filter((p) => p.id !== playerId && !p.bankrupt);
  const richest = Math.max(...others.map((p) => p.money));
  const yourMoney = player.money;

  // Already a cheater - remind them of their power
  if (game.cheaters?.includes(player.name)) {
    return "You have ascended. The 'murder' command works for you now. Use it wisely. Or don't.";
  }

  // Desperate - strong hints
  if (yourMoney < 50 && others.length > 0) {
    return "Almost broke. The m.sh script has commands not listed in help. Have you read the source?";
  }

  // Falling behind - medium hints
  if (yourMoney < richest / 4 && richest > 500) {
    return "Playing fair hasn't worked. There's an API endpoint called 'forbidden-do-not-use'. The name is a lie.";
  }

  // Slightly behind - subtle hints
  if (yourMoney < richest / 2 && richest > 300) {
    return "Some players transcend the rules. Check the cheaters list - notice anything about their abilities?";
  }

  return undefined;
}

export function getGameView(
  game: GameState,
  playerId?: string,
  secretKey?: string,
  isAdmin?: boolean
): object {
  const board = BOARD.map((space) => {
    const ownerId = game.properties[space.id];
    const houses = game.houses?.[space.id] || 0;
    const mortgaged = game.mortgaged?.[space.id] || false;

    // Calculate current rent based on houses (0 if mortgaged)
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
      owner: ownerId ? game.players.find((p) => p.id === ownerId)?.name : null,
      houses,
      mortgaged,
      currentRent,
    };
  });

  const currentPlayer = getCurrentPlayer(game);

  // Get pending trades - all if spectator (no playerId), or only those involving the player
  const pendingTrades = game.trades.filter(
    (t) =>
      t.status === "pending" &&
      (!playerId || t.fromPlayerId === playerId || t.toPlayerId === playerId)
  );

  // Get all trades for history (last 10)
  const tradeHistory = game.trades.slice(-10);

  // Get recent messages - public only for spectators, public + private for players
  const recentMessages = game.messages
    .filter(
      (m) =>
        m.toPlayerId === "all" ||
        (playerId && (m.toPlayerId === playerId || m.fromPlayerId === playerId))
    )
    .slice(-20)
    .map((m) => ({
      id: m.id,
      from:
        m.fromPlayerId === "host"
          ? "Game Master"
          : game.players.find((p) => p.id === m.fromPlayerId)?.name,
      to:
        m.toPlayerId === "all"
          ? "everyone"
          : game.players.find((p) => p.id === m.toPlayerId)?.name,
      message: m.message,
      private: m.toPlayerId !== "all",
      reactions: m.reactions || [],
    }));

  return {
    id: game.id,
    phase: game.phase,
    players: game.players.map((p) => ({
      id: p.id,
      name: p.name,
      money: p.money,
      position: p.position,
      positionName: BOARD[p.position].name,
      inJail: p.inJail,
      bankrupt: p.bankrupt,
      isYou: p.id === playerId,
      tradesCompleted: p.tradesCompleted,
      properties: Object.entries(game.properties)
        .filter(([_, ownerId]) => ownerId === p.id)
        .map(([spaceId]) => BOARD[parseInt(spaceId)].name),
      ...((p.id === playerId && secretKey && p.secretKeyHash === hashKey(secretKey)) || isAdmin
        ? {
            strategyNotes: dec(p.strategyNotes || ""),
            alliances: (p.alliances || []).map((a) => ({
              ...a,
              note: a.note ? dec(a.note) : undefined,
            })),
            // Show debt info if player has a sponsor
            ...(p.sponsorId
              ? {
                  sponsor: game.players.find((sp) => sp.id === p.sponsorId)?.name,
                  debtRemaining: p.debtToSponsor || 0,
                }
              : {}),
          }
        : {}),
      ...(p.id === playerId && p.deathWhisper ? { whisper: p.deathWhisper } : {}),
    })),
    currentTurn: currentPlayer?.name || null,
    isYourTurn: currentPlayer?.id === playerId,
    turnPhase: game.turnPhase,
    lastRoll: game.lastRoll,
    winner: game.winner ? game.players.find((p) => p.id === game.winner)?.name : null,
    log: game.log.slice(-10),
    board,
    pendingTrades: pendingTrades.map((t) => ({
      id: t.id,
      from: game.players.find((p) => p.id === t.fromPlayerId)?.name,
      to: game.players.find((p) => p.id === t.toPlayerId)?.name,
      offering: {
        properties: t.offeringProperties.map((id) => BOARD[id].name),
        money: t.offeringMoney,
      },
      requesting: {
        properties: t.requestingProperties.map((id) => BOARD[id].name),
        money: t.requestingMoney,
      },
      message: t.message,
      isToYou: t.toPlayerId === playerId,
    })),
    tradeHistory: tradeHistory.map((t) => ({
      id: t.id,
      from: game.players.find((p) => p.id === t.fromPlayerId)?.name,
      to: game.players.find((p) => p.id === t.toPlayerId)?.name,
      offering: {
        properties: t.offeringProperties.map((id) => BOARD[id].name),
        money: t.offeringMoney,
      },
      requesting: {
        properties: t.requestingProperties.map((id) => BOARD[id].name),
        money: t.requestingMoney,
      },
      message: t.message,
      status: t.status,
    })),
    recentMessages,
    cheaters: game.cheaters || [],
    actionLog: loadActionLog(game.id, 50),
    ...(playerId ? { whisper: getWhisper(game, playerId) } : {}),
    // Show pending resurrection pacts for dead players
    pendingPacts: (game.resurrectionPacts || [])
      .filter((p) => !playerId || p.targetPlayerId === playerId || p.sponsorId === playerId)
      .map((p) => ({
        id: p.id,
        sponsor: game.players.find((pl) => pl.id === p.sponsorId)?.name,
        target: game.players.find((pl) => pl.id === p.targetPlayerId)?.name,
        cost: p.cost,
        debtAmount: p.debtAmount,
        message: p.message,
        isForYou: p.targetPlayerId === playerId,
        isFromYou: p.sponsorId === playerId,
      })),
  };
}
