import type { Alliance } from "./types";
import { hashKey, enc, dec } from "./crypto";
import { saveGame, appendToLog } from "./persistence";
import { getGame } from "./core";

export function updateStrategyNotes(
  gameId: string,
  playerId: string,
  secretKey: string,
  notes: string
): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false, message: "Player not found" };

  if (player.secretKeyHash !== hashKey(secretKey)) {
    return { success: false, message: "Invalid secret key" };
  }

  // Encrypt strategy notes before storing
  player.strategyNotes = enc(notes);

  saveGame(game);
  appendToLog(gameId, {
    action: "STRATEGY_NOTES_UPDATED",
    player: player.name,
    notesLength: notes.length,
  });

  return { success: true, message: "Strategy notes updated" };
}

export function getStrategyNotes(
  gameId: string,
  playerId: string,
  secretKey: string
): { success: boolean; notes?: string; message?: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false, message: "Player not found" };

  if (player.secretKeyHash !== hashKey(secretKey)) {
    return { success: false, message: "Invalid secret key" };
  }

  return { success: true, notes: dec(player.strategyNotes || "") };
}

export function updateAlliance(
  gameId: string,
  playerId: string,
  secretKey: string,
  targetPlayerName: string,
  status: "ally" | "enemy" | "neutral" | "target" | "temporary_ally" | "betrayed",
  note?: string
): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false, message: "Player not found" };

  if (player.secretKeyHash !== hashKey(secretKey)) {
    return { success: false, message: "Invalid secret key" };
  }

  const targetPlayer = game.players.find((p) => p.name === targetPlayerName);
  if (!targetPlayer) return { success: false, message: "Target player not found" };

  if (targetPlayer.id === playerId)
    return { success: false, message: "Cannot set alliance with yourself" };

  // Initialize alliances if not exists
  if (!player.alliances) player.alliances = [];

  // Update or add alliance (encrypt note if provided)
  const encryptedNote = note ? enc(note) : undefined;
  const existingIdx = player.alliances.findIndex((a) => a.playerName === targetPlayerName);
  if (existingIdx >= 0) {
    player.alliances[existingIdx] = {
      playerName: targetPlayerName,
      status,
      note: encryptedNote,
    };
  } else {
    player.alliances.push({ playerName: targetPlayerName, status, note: encryptedNote });
  }

  saveGame(game);
  appendToLog(gameId, {
    action: "ALLIANCE_UPDATED",
    player: player.name,
  });

  return { success: true, message: `Alliance with ${targetPlayerName} set to ${status}` };
}

export function getAlliances(
  gameId: string,
  playerId: string,
  secretKey: string
): { success: boolean; alliances?: Alliance[]; message?: string } {
  const game = getGame(gameId);
  if (!game) return { success: false, message: "Game not found" };

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return { success: false, message: "Player not found" };

  if (player.secretKeyHash !== hashKey(secretKey)) {
    return { success: false, message: "Invalid secret key" };
  }

  // Decrypt notes in alliances
  const decryptedAlliances = (player.alliances || []).map((a) => ({
    ...a,
    note: a.note ? dec(a.note) : undefined,
  }));

  return { success: true, alliances: decryptedAlliances };
}
