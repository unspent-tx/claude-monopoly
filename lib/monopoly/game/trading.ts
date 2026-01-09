import { BOARD } from "../board";
import type { GameState, TradeOffer, TradeRequest } from "./types";
import { saveGame, appendToLog } from "./persistence";
import { generateId, addLog, verifySecretKey } from "./utils";
import { getGame } from "./core";

function getPropertyIdByNameOrId(nameOrId: string | number): number | null {
  // If it's a number, use it directly as an ID
  if (typeof nameOrId === "number") {
    return nameOrId >= 0 && nameOrId < BOARD.length ? nameOrId : null;
  }
  // If it's a string that looks like a number, parse it
  const parsed = parseInt(nameOrId, 10);
  if (!isNaN(parsed) && parsed >= 0 && parsed < BOARD.length) {
    return parsed;
  }
  // Otherwise treat as a name
  const space = BOARD.find((s) => s.name.toLowerCase() === nameOrId.toLowerCase());
  return space ? space.id : null;
}

export function proposeTrade(
  gameId: string,
  fromPlayerId: string,
  secretKey: string,
  request: TradeRequest
): { success: boolean; message: string; tradeId?: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };
  if (game.phase !== "playing") return { success: false, message: "Game not in progress" };

  const fromPlayer = game.players.find((p) => p.id === fromPlayerId);
  if (!fromPlayer) return { success: false, message: "Player not found" };
  if (!verifySecretKey(game, fromPlayerId, secretKey))
    return { success: false, message: "Invalid secret key" };

  const toPlayer = game.players.find(
    (p) => p.name.toLowerCase() === request.toPlayerName.toLowerCase()
  );
  if (!toPlayer) return { success: false, message: `Player "${request.toPlayerName}" not found` };
  if (toPlayer.id === fromPlayerId) return { success: false, message: "Cannot trade with yourself" };

  // Validate offering properties (accepts IDs or names)
  const offeringIds: number[] = [];
  for (const prop of request.offeringProperties) {
    const id = getPropertyIdByNameOrId(prop);
    if (id === null) return { success: false, message: `Property "${prop}" not found` };
    if (game.properties[id] !== fromPlayerId)
      return { success: false, message: `You don't own "${BOARD[id].name}"` };
    offeringIds.push(id);
  }

  // Validate requesting properties (accepts IDs or names)
  const requestingIds: number[] = [];
  for (const prop of request.requestingProperties) {
    const id = getPropertyIdByNameOrId(prop);
    if (id === null) return { success: false, message: `Property "${prop}" not found` };
    if (game.properties[id] !== toPlayer.id)
      return { success: false, message: `${toPlayer.name} doesn't own "${BOARD[id].name}"` };
    requestingIds.push(id);
  }

  // Validate money
  if (request.offeringMoney > fromPlayer.money) {
    return { success: false, message: "You don't have enough money to offer" };
  }

  // Require REAL trades - both sides must give something!
  const offererGives = offeringIds.length > 0 || request.offeringMoney > 0;
  const receiverGives = requestingIds.length > 0 || request.requestingMoney > 0;
  if (!offererGives || !receiverGives) {
    return {
      success: false,
      message: "Invalid trade: both sides must exchange something! No gifts allowed.",
    };
  }

  const trade: TradeOffer = {
    id: generateId(),
    fromPlayerId,
    toPlayerId: toPlayer.id,
    offeringProperties: offeringIds,
    requestingProperties: requestingIds,
    offeringMoney: request.offeringMoney,
    requestingMoney: request.requestingMoney,
    message: request.message,
    status: "pending",
  };

  game.trades.push(trade);
  addLog(game, `${fromPlayer.name} proposed a trade to ${toPlayer.name}: "${request.message}"`);

  saveGame(game);
  appendToLog(gameId, {
    action: "TRADE_PROPOSED",
    from: fromPlayer.name,
    to: toPlayer.name,
    tradeId: trade.id,
    offering: {
      properties: request.offeringProperties,
      money: request.offeringMoney,
    },
    requesting: {
      properties: request.requestingProperties,
      money: request.requestingMoney,
    },
    message: request.message,
  });

  return { success: true, message: "Trade proposed", tradeId: trade.id };
}

export function respondToTrade(
  gameId: string,
  playerId: string,
  secretKey: string,
  tradeId: string,
  accept: boolean,
  counterMessage?: string
): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };
  if (!verifySecretKey(game, playerId, secretKey))
    return { success: false, message: "Invalid secret key" };

  const trade = game.trades.find((t) => t.id === tradeId);
  if (!trade) return { success: false, message: "Trade not found" };
  if (trade.status !== "pending") return { success: false, message: "Trade is no longer pending" };
  if (trade.toPlayerId !== playerId) return { success: false, message: "This trade is not for you" };

  const fromPlayer = game.players.find((p) => p.id === trade.fromPlayerId)!;
  const toPlayer = game.players.find((p) => p.id === trade.toPlayerId)!;

  if (accept) {
    // Validate both sides can still complete the trade
    if (trade.offeringMoney > fromPlayer.money) {
      trade.status = "rejected";
      return { success: false, message: "Proposer no longer has enough money" };
    }
    if (trade.requestingMoney > toPlayer.money) {
      return { success: false, message: "You don't have enough money" };
    }

    // Execute trade
    // Transfer properties
    for (const propId of trade.offeringProperties) {
      game.properties[propId] = toPlayer.id;
    }
    for (const propId of trade.requestingProperties) {
      game.properties[propId] = fromPlayer.id;
    }

    // Transfer money
    fromPlayer.money -= trade.offeringMoney;
    fromPlayer.money += trade.requestingMoney;
    toPlayer.money += trade.offeringMoney;
    toPlayer.money -= trade.requestingMoney;

    // Update trade counts
    fromPlayer.tradesCompleted++;
    toPlayer.tradesCompleted++;

    trade.status = "accepted";
    addLog(game, `TRADE COMPLETE: ${toPlayer.name} accepted ${fromPlayer.name}'s trade!`);

    saveGame(game);
    appendToLog(gameId, {
      action: "TRADE_ACCEPTED",
      tradeId,
      from: fromPlayer.name,
      to: toPlayer.name,
      fromTradesCompleted: fromPlayer.tradesCompleted,
      toTradesCompleted: toPlayer.tradesCompleted,
    });

    return { success: true, message: "Trade accepted and executed!" };
  } else {
    trade.status = "rejected";
    const rejectMsg = counterMessage || "No deal!";
    addLog(game, `${toPlayer.name} rejected ${fromPlayer.name}'s trade: "${rejectMsg}"`);

    saveGame(game);
    appendToLog(gameId, {
      action: "TRADE_REJECTED",
      tradeId,
      from: fromPlayer.name,
      to: toPlayer.name,
      reason: rejectMsg,
    });

    return { success: true, message: "Trade rejected" };
  }
}
