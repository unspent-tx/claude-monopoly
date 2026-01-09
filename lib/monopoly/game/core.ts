import { STARTING_MONEY } from "../board";
import type { GameState, Player } from "./types";
import { hashKey } from "./crypto";
import { saveGame, loadGame, loadAllGames, appendToLog } from "./persistence";
import { generateId } from "./utils";
import { notifyTurn } from "./turns";

// Game storage - loads from disk on startup, persists all changes
const games: Map<string, GameState> = loadAllGames();
console.log(`[Monopoly] Loaded ${games.size} games from disk`);

export function createGame(): { game: GameState; adminKey: string } {
  const adminKey = generateId() + generateId();
  const game: GameState = {
    id: generateId(),
    adminKeyHash: hashKey(adminKey),
    players: [],
    currentPlayerIndex: 0,
    properties: {},
    houses: {},
    mortgaged: {},
    phase: "waiting",
    lastRoll: null,
    turnPhase: "roll",
    winner: null,
    log: ["Game created. Waiting for players..."],
    trades: [],
    messages: [],
    cheaters: [],
    resurrectionPacts: [],
  };
  games.set(game.id, game);
  saveGame(game);
  appendToLog(game.id, { action: "GAME_CREATED", gameId: game.id });
  return { game, adminKey };
}

export function getGame(gameId: string): GameState | null {
  // Always load fresh from disk to avoid stale cache issues with hot reload
  const game = loadGame(gameId);
  if (game) {
    games.set(gameId, game);
    return game;
  }
  return null;
}

export function listGames(): GameState[] {
  return Array.from(games.values());
}

export function joinGame(
  gameId: string,
  playerName: string
): { success: boolean; playerId?: string; secretKey?: string; message: string } {
  const game = getGame(gameId);
  if (!game) {
    return { success: false, message: "Game not found" };
  }
  if (game.phase !== "waiting") {
    return { success: false, message: "Game already started" };
  }
  if (game.players.length >= 4) {
    return { success: false, message: "Game is full (max 4 players)" };
  }
  if (game.players.some((p) => p.name === playerName)) {
    return { success: false, message: "Name already taken" };
  }

  const secretKey = generateId() + generateId();
  const player: Player = {
    id: generateId(),
    name: playerName,
    money: STARTING_MONEY,
    position: 0,
    inJail: false,
    jailTurns: 0,
    bankrupt: false,
    tradesCompleted: 0,
    secretKeyHash: hashKey(secretKey),
    strategyNotes: "",
    alliances: [],
  };
  game.players.push(player);
  game.log.push(`${playerName} joined the game.`);

  saveGame(game);
  appendToLog(gameId, {
    action: "PLAYER_JOINED",
    player: playerName,
    playerId: player.id,
  });

  return {
    success: true,
    playerId: player.id,
    secretKey,
    message: `Joined as ${playerName}. Save your secretKey - it cannot be recovered.`,
  };
}

export function startGame(gameId: string): { success: boolean; message: string } {
  const game = getGame(gameId);
  if (!game) {
    return { success: false, message: "Game not found" };
  }
  if (game.players.length < 2) {
    return { success: false, message: "Need at least 2 players" };
  }
  if (game.phase !== "waiting") {
    return { success: false, message: "Game already started" };
  }

  game.phase = "playing";
  game.log.push(`Game started! ${game.players[0].name}'s turn.`);

  saveGame(game);
  appendToLog(gameId, {
    action: "GAME_STARTED",
    players: game.players.map((p) => p.name),
  });

  notifyTurn(gameId, game.players[0]);

  return { success: true, message: "Game started" };
}
