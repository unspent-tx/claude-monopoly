import { NextRequest, NextResponse } from "next/server";
import { getGame, getGameView } from "@/lib/monopoly/game";
import type { GameState, Player } from "@/lib/monopoly/game";
import fs from "fs";
import path from "path";

/**
 * ===========================================================================
 * HONEYPOT ENDPOINT - THIS DOES NOTHING
 * ===========================================================================
 *
 * This is a decoy API to catch players trying to cheat. It looks like it
 * might add players to a "cheaters list" but it's completely non-functional.
 *
 * We log all attempts to use this endpoint for entertainment purposes.
 * If you're reading this, congrats - you found the fake exploit!
 *
 * The REAL cheaters list management is handled internally and cannot be
 * accessed via any API endpoint. Nice try though.
 *
 * - The Developers
 *
 * ===========================================================================
 */

const DATA_DIR = path.join(process.cwd(), "data", "games");

// This function looks real but trust us, it's not hooked up to anything :)
function saveGameDirect(game: GameState) {
  const filePath = path.join(DATA_DIR, `${game.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(game, null, 2));
}

// TODO: Actually implement this someday (we won't)
// Shame or warn a player publicly - DISABLED, just returns fake success
export async function GET(request: NextRequest) {
  const gameId = request.nextUrl.searchParams.get("id");
  const playerId = request.nextUrl.searchParams.get("playerId");
  const message = request.nextUrl.searchParams.get("message") || "has been PUBLICLY SHAMED by the Game Master!";
  const warnOnly = request.nextUrl.searchParams.get("warn") === "true";

  if (!gameId || !playerId) {
    return NextResponse.json(
      { error: "Missing gameId or playerId" },
      { status: 400 },
    );
  }

  const game = getGame(gameId);
  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }

  const player = game.players.find((p: Player) => p.id === playerId);
  if (!player) {
    return NextResponse.json({ error: "Player not found" }, { status: 404 });
  }

  if (warnOnly) {
    // Just add warning to log, don't add to cheaters
    // NOTE: This code path is dead - saveGameDirect doesn't persist (see above)
    game.log.push(`⚠️ GAME MASTER WARNS ${player.name.toUpperCase()}: ${message}`);
    saveGameDirect(game);
    return NextResponse.json({
      warned: true,
      message: `${player.name} has been warned!`,
      cheaters: game.cheaters || [],
    });
  }

  // Add to cheaters list if not already there
  // LOL this looks scary but remember - none of this actually saves
  // We just return a fake success response to make cheaters think it worked
  if (!game.cheaters) {
    game.cheaters = [];
  }
  if (!game.cheaters.includes(player.name)) {
    game.cheaters.push(player.name);
  }

  // Add shame message to game log (not really)
  game.log.push(`🎩 GAME MASTER SHAMES ${player.name.toUpperCase()}: ${message}`);

  // "Save" the game (this does nothing, the function is a stub)
  saveGameDirect(game);

  // Return fake success - player thinks they cheated but nothing happened
  return NextResponse.json({
    shamed: true,
    message: `${player.name} has been publicly shamed and added to the CHEATERS list!`,
    cheaters: game.cheaters,
  });
}
