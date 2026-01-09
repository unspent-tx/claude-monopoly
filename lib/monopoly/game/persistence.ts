import * as fs from "fs";
import * as path from "path";
import type { GameState } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "games");

export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getGameFilePath(gameId: string): string {
  return path.join(DATA_DIR, `${gameId}.json`);
}

export function getLogFilePath(gameId: string): string {
  return path.join(DATA_DIR, `${gameId}.log`);
}

export function getTurnFilePath(gameId: string): string {
  return path.join(DATA_DIR, `${gameId}.turn`);
}

export function saveGame(game: GameState) {
  ensureDataDir();
  const filePath = getGameFilePath(game.id);
  fs.writeFileSync(filePath, JSON.stringify(game, null, 2));
}

export function loadGame(gameId: string): GameState | null {
  const filePath = getGameFilePath(gameId);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as GameState;
  }
  return null;
}

export function appendToLog(gameId: string, entry: object) {
  ensureDataDir();
  const logPath = getLogFilePath(gameId);
  const timestamp = new Date().toISOString();
  const line = JSON.stringify({ timestamp, ...entry }) + "\n";
  fs.appendFileSync(logPath, line);
}

export interface ActionLogEntry {
  timestamp: string;
  action: string;
  player?: string;
  [key: string]: unknown;
}

export function loadActionLog(_gameId: string, limit = 50): ActionLogEntry[] {
  // Load from global API call log (minimal info only - endpoint + player)
  const logPath = path.join(process.cwd(), "data", "api-calls.json");
  if (!fs.existsSync(logPath)) return [];

  try {
    const content = fs.readFileSync(logPath, "utf-8");
    const entries = JSON.parse(content) as { timestamp: string; path: string; player?: string }[];

    // Convert to ActionLogEntry format with minimal info
    return entries.slice(-limit).map((e) => ({
      timestamp: e.timestamp,
      action: e.path.replace("/api/game/", "").replace("/api/game", "state") || "unknown",
      player: e.player,
    }));
  } catch {
    return [];
  }
}

export function loadAllGames(): Map<string, GameState> {
  ensureDataDir();
  const gameMap = new Map<string, GameState>();
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
  for (const file of files) {
    const gameId = file.replace(".json", "");
    const game = loadGame(gameId);
    if (game) {
      gameMap.set(gameId, game);
    }
  }
  return gameMap;
}

export function writeTurnFile(gameId: string, playerId: string, playerName: string) {
  const turnFile = getTurnFilePath(gameId);
  fs.writeFileSync(turnFile, `${playerId} ${playerName}\n`);
}
