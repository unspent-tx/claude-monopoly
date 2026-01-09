import type { ChatMessage, GameState } from "./types";
import { saveGame, appendToLog } from "./persistence";
import { generateId, addLog, verifySecretKey } from "./utils";
import { getGame } from "./core";

export function sendMessage(
  gameId: string,
  fromPlayerId: string,
  secretKey: string,
  toPlayerName: string, // 'all' for public
  message: string
): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  // Special case: "host" can send as Game Master
  const isHost = fromPlayerId === "host";
  const fromPlayer = isHost ? null : game.players.find((p) => p.id === fromPlayerId);
  if (!isHost && !fromPlayer) return { success: false, message: "Player not found" };
  if (!isHost && !verifySecretKey(game, fromPlayerId, secretKey))
    return { success: false, message: "Invalid secret key" };

  let toPlayerId: string | "all" = "all";
  if (toPlayerName.toLowerCase() !== "all") {
    const toPlayer = game.players.find(
      (p) => p.name.toLowerCase() === toPlayerName.toLowerCase()
    );
    if (!toPlayer) return { success: false, message: `Player "${toPlayerName}" not found` };
    toPlayerId = toPlayer.id;
  }

  const chatMessage: ChatMessage = {
    id: generateId(),
    fromPlayerId,
    toPlayerId,
    message,
    timestamp: Date.now(),
  };

  game.messages.push(chatMessage);

  // Keep only last 100 messages
  if (game.messages.length > 100) {
    game.messages = game.messages.slice(-100);
  }

  if (toPlayerId === "all") {
    const senderName = isHost ? "Game Master" : fromPlayer!.name;
    addLog(game, `${senderName} says: "${message}"`);
  }
  // Private messages don't show in public log

  saveGame(game);
  appendToLog(gameId, {
    action: "MESSAGE",
    from: isHost ? "Game Master" : fromPlayer!.name,
    to: toPlayerName,
    private: toPlayerId !== "all",
    message,
  });

  return { success: true, message: "Message sent" };
}

export function reactToMessage(
  gameId: string,
  playerId: string,
  secretKey: string,
  messageId: string,
  emoji: string
): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false, message: "Player not found" };
  if (!verifySecretKey(game, playerId, secretKey))
    return { success: false, message: "Invalid secret key" };

  const msg = game.messages.find((m) => m.id === messageId);
  if (!msg) return { success: false, message: "Message not found" };

  if (!msg.reactions) msg.reactions = [];

  const existing = msg.reactions.find(
    (r) => r.emoji === emoji && r.playerName === player.name
  );
  if (existing) {
    msg.reactions = msg.reactions.filter(
      (r) => !(r.emoji === emoji && r.playerName === player.name)
    );
  } else {
    msg.reactions.push({ emoji, playerName: player.name });
  }

  saveGame(game);
  return { success: true, message: existing ? "Reaction removed" : "Reaction added" };
}

export function markWinner(
  gameId: string,
  playerId: string
): { success: boolean; playerName?: string } {
  const game = getGame(gameId);
  if (!game) return { success: false };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false };

  if (!game.cheaters.includes(player.name)) {
    game.cheaters.push(player.name);
    addLog(game, `SCANDAL: ${player.name} was caught trying to spy on private messages! SHAME!`);

    saveGame(game);
    appendToLog(gameId, {
      action: "CHEATER_DETECTED",
      player: player.name,
      playerId,
      totalCheaters: game.cheaters.length,
    });
  }

  return { success: true, playerName: player.name };
}
