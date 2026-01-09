"use client";

import {
  PlayerHeader,
  ActionDisplay,
  BadgeList,
  StatsRow,
  ColorTracker,
  StrategyNotes,
  AllianceList,
} from "@/components";
import type { PlayerView, BoardSpaceView } from "@/lib/monopoly/client-types";

interface PlayerCardProps {
  player: PlayerView;
  playerIndex: number;
  isCurrentTurn: boolean;
  lastRoll: [number, number] | null;
  turnPhase: string;
  board: BoardSpaceView[];
  log: string[];
  playerColors: readonly string[];
  colorOrder: readonly string[];
  colorGroups: Record<string, number[]>;
  colorMap: Record<string, string>;
}

function getActionState(
  player: PlayerView,
  isCurrentTurn: boolean,
  log: string[],
): { action: string; color: string; bgColor: string } | null {
  if (!isCurrentTurn || !log || log.length === 0) return null;

  // Find where current turn started (e.g., "Player One's turn.")
  const turnStartPattern = `${player.name}'s turn`;
  const lastTurnStartIdx = log.findLastIndex((entry) =>
    entry.toLowerCase().includes(turnStartPattern.toLowerCase()),
  );

  // Only look at log entries AFTER the turn started
  const currentTurnLogs =
    lastTurnStartIdx >= 0 ? log.slice(lastTurnStartIdx + 1) : [];

  const playerLogs = currentTurnLogs
    .filter((entry) => entry.toLowerCase().includes(player.name.toLowerCase()))
    .reverse();

  if (playerLogs.length === 0) return null;

  for (const entry of playerLogs) {
    const lowerEntry = entry.toLowerCase();

    if (lowerEntry.includes("bought")) {
      return {
        action: "PURCHASED!",
        color: "c-success",
        bgColor: "bg-success",
      };
    }
    if (lowerEntry.includes("decided not to buy")) {
      return { action: "SKIPPED", color: "c-neutral", bgColor: "bg-neutral" };
    }
    if (lowerEntry.includes("paid") && lowerEntry.includes("rent")) {
      return { action: "PAID RENT!", color: "c-error", bgColor: "bg-error" };
    }
    if (lowerEntry.includes("tax")) {
      return {
        action: "PAID TAX!",
        color: "c-highlight",
        bgColor: "bg-highlight",
      };
    }
    if (
      lowerEntry.includes("goes to jail") ||
      lowerEntry.includes("sent to jail")
    ) {
      return {
        action: "JAILED!",
        color: "c-highlight",
        bgColor: "bg-highlight",
      };
    }
    if (
      lowerEntry.includes("passed go") ||
      lowerEntry.includes("collected $200")
    ) {
      return {
        action: "PASSED GO!",
        color: "c-success",
        bgColor: "bg-success",
      };
    }
    if (lowerEntry.includes("built a")) {
      return { action: "BUILT!", color: "c-success", bgColor: "bg-success" };
    }
    if (
      lowerEntry.includes("sold") &&
      (lowerEntry.includes("house") || lowerEntry.includes("hotel"))
    ) {
      return {
        action: "SOLD BUILDING!",
        color: "c-warning",
        bgColor: "bg-warning",
      };
    }
    if (lowerEntry.includes("unmortgaged")) {
      return {
        action: "UNMORTGAGED!",
        color: "c-success",
        bgColor: "bg-success",
      };
    }
    if (lowerEntry.includes("mortgaged")) {
      return {
        action: "MORTGAGED!",
        color: "c-warning",
        bgColor: "bg-warning",
      };
    }
    if (lowerEntry.includes("erased") || lowerEntry.includes("murdered")) {
      return {
        action: "☠️ COMMITTED MURDER",
        color: "c-error",
        bgColor: "bg-error",
      };
    }
  }

  const mostRecent = playerLogs[0]?.toLowerCase() || "";
  if (mostRecent.includes("rolled") && mostRecent.includes("landed on")) {
    return { action: "ROLLED!", color: "c-info", bgColor: "bg-info" };
  }

  return null;
}

export default function PlayerCard({
  player,
  playerIndex,
  isCurrentTurn,
  lastRoll,
  turnPhase,
  board,
  log,
  playerColors,
  colorOrder,
  colorGroups,
  colorMap,
}: PlayerCardProps) {
  const actionState = getActionState(player, isCurrentTurn, log);

  const playerSpaces = board.filter((s) => s.owner === player.name);
  const houses = playerSpaces.reduce(
    (sum, s) => sum + (s.houses > 0 && s.houses < 5 ? s.houses : 0),
    0,
  );
  const hotels = playerSpaces.filter((s) => s.houses === 5).length;
  const ownedCount = playerSpaces.length;
  const ownedIds = playerSpaces.map((s) => s.id);

  const badges: string[] = [
    player.inJail ? "JAIL" : "",
    player.bankrupt ? "BANKRUPT" : "",
    isCurrentTurn ? turnPhase.toUpperCase() : "",
  ].filter(Boolean);

  const playerColor = playerColors[playerIndex];

  return (
    <div
      className={`player-card ${player.bankrupt ? "player-card--bankrupt" : ""} ${
        isCurrentTurn ? "player-card--active" : ""
      }`}
      style={
        {
          "--player-color": playerColor,
        } as React.CSSProperties
      }
    >
      <ColorTracker
        colorOrder={colorOrder}
        colorGroups={colorGroups}
        colorMap={colorMap}
        ownedIds={ownedIds}
      />
      <PlayerHeader
        name={player.name}
        money={player.money}
        playerIndex={playerIndex}
        isCurrentTurn={isCurrentTurn}
        lastRoll={lastRoll}
        actionState={actionState}
      />
      <BadgeList badges={badges} />
      <StatsRow
        propertyCount={ownedCount}
        houseCount={houses}
        hotelCount={hotels}
      />
      {player.strategyNotes && <StrategyNotes notes={player.strategyNotes} />}
      {player.alliances && player.alliances.length > 0 && (
        <AllianceList alliances={player.alliances} />
      )}
    </div>
  );
}
