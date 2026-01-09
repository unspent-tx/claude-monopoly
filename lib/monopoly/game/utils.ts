import type { GameState, Player } from "./types";
import { hashKey } from "./crypto";

export function generateId(): string {
  return Math.random().toString(36).substring(2, 8);
}

export function rollDice(): [number, number] {
  return [Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1];
}

export function getCurrentPlayer(game: GameState): Player | null {
  const activePlayers = game.players.filter((p) => !p.bankrupt);
  if (activePlayers.length === 0) return null;

  const player = game.players[game.currentPlayerIndex];
  if (player && !player.bankrupt) {
    return player;
  }

  return activePlayers[0] || null;
}

export function addLog(game: GameState, message: string) {
  game.log.push(message);
  if (game.log.length > 50) {
    game.log = game.log.slice(-50);
  }
}

export function verifySecretKey(game: GameState, playerId: string, secretKey: string): boolean {
  const player = game.players.find((p) => p.id === playerId);
  if (!player) return false;
  return player.secretKeyHash === hashKey(secretKey);
}

export function verifyAdminKey(game: GameState, adminKey: string): boolean {
  return game.adminKeyHash === hashKey(adminKey);
}
