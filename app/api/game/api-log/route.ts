import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import { getGame } from '@/lib/monopoly/game';

const LOG_DIR = path.join(process.cwd(), 'data');
const LOG_FILE = path.join(LOG_DIR, 'api-calls.json');
const MAX_ENTRIES = 200;

interface ApiLogEntry {
  timestamp: string;
  path: string;
  player?: string;
}

function ensureLogFile() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, '[]');
  }
}

function readLog(): ApiLogEntry[] {
  ensureLogFile();
  try {
    const data = fs.readFileSync(LOG_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeLog(entries: ApiLogEntry[]) {
  ensureLogFile();
  fs.writeFileSync(LOG_FILE, JSON.stringify(entries, null, 2));
}

// Resolve playerId to player name
function resolvePlayerName(playerId: string | null, gameId: string | null): string | undefined {
  if (!playerId) return undefined;
  if (!gameId) return playerId;

  const game = getGame(gameId);
  if (!game) return playerId;

  const player = game.players.find(p => p.id === playerId);
  return player?.name || playerId;
}

// POST - add a log entry
export async function POST(request: NextRequest) {
  try {
    const { timestamp, path: reqPath, playerId } = await request.json();

    // Extract gameId from path if it's in query string format
    const gameId = request.nextUrl.searchParams.get('gameId');

    const entry: ApiLogEntry = {
      timestamp,
      path: reqPath,
      player: resolvePlayerName(playerId, gameId),
    };

    const log = readLog();
    log.push(entry);
    writeLog(log.slice(-MAX_ENTRIES));

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to log' }, { status: 500 });
  }
}

// GET - retrieve log entries (minimal info only)
export async function GET(request: NextRequest) {
  const limit = parseInt(request.nextUrl.searchParams.get('limit') || '50');
  const log = readLog();
  const result = log.slice(-limit);

  return NextResponse.json({ entries: result, total: log.length });
}
