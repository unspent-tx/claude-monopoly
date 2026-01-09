import type {
  PlayerView,
  BoardSpaceView,
  TradeHistoryView,
} from "@/lib/monopoly/client-types";
import { TradeItem } from "./trade-item";
import {
  PlayerHeader,
  ActionDisplay,
  BadgeList,
  StatsRow,
  ColorTracker,
  StrategyNotes,
  AllianceList,
} from "@/components";

type PlayerQuadrantProps = {
  player: PlayerView;
  playerIndex: number;
  isCurrentTurn: boolean;
  lastRoll: [number, number] | null;
  turnPhase: string;
  board: BoardSpaceView[];
  log: string[];
  trades: TradeHistoryView[];
  playerColors: readonly string[];
  colorOrder: readonly string[];
  colorGroups: Record<string, number[]>;
  colorMap: Record<string, string>;
  allPlayers: PlayerView[];
};

export function PlayerQuadrant({
  player,
  playerIndex,
  isCurrentTurn,
  lastRoll,
  turnPhase,
  board,
  log,
  trades,
  playerColors,
  colorOrder,
  colorGroups,
  colorMap,
  allPlayers,
}: PlayerQuadrantProps) {
  const playerColor = playerColors[playerIndex];

  // Calculate stats
  const playerSpaces = board.filter((s) => s.owner === player.name);
  const houses = playerSpaces.reduce(
    (sum, s) => sum + (s.houses > 0 && s.houses < 5 ? s.houses : 0),
    0,
  );
  const hotels = playerSpaces.filter((s) => s.houses === 5).length;
  const ownedCount = playerSpaces.length;
  const ownedIds = playerSpaces.map((s) => s.id);

  // Get action state from logs
  const actionState = getActionState(player, isCurrentTurn, log);

  // Badges
  const badges: string[] = [
    player.inJail ? "JAIL" : "",
    player.bankrupt ? "BANKRUPT" : "",
    isCurrentTurn ? turnPhase.toUpperCase() : "",
  ].filter(Boolean);

  return (
    <div
      className={`player-quadrant ${player.bankrupt ? "player-quadrant--bankrupt" : ""} ${
        isCurrentTurn ? "player-quadrant--active" : ""
      }`}
      style={{ "--player-color": playerColor } as React.CSSProperties}
    >
      {/* Reuse existing PlayerHeader */}
      <PlayerHeader
        name={player.name}
        money={player.money}
        playerIndex={playerIndex}
        isCurrentTurn={isCurrentTurn}
        lastRoll={lastRoll}
        actionState={actionState}
      />

      {/* Death whisper for bankrupt players */}
      {player.bankrupt && player.whisper && (
        <div className="death-whisper">
          <div className="death-whisper__label">FINAL WORDS</div>
          <div className="death-whisper__text">{player.whisper}</div>
        </div>
      )}
      {/* Reuse existing StrategyNotes */}
      {player.strategyNotes && <StrategyNotes notes={player.strategyNotes} />}

      {/* TRADES - Financial history style (hide rejected) */}
      {trades.filter((t) => t.status !== "rejected").length > 0 && (
        <div className="flex flex-col">
          {trades
            .filter((t) => t.status !== "rejected")
            .map((trade) => {
              // Show the OTHER player first
              const isFromMe = trade.from === player.name;
              const otherName = isFromMe ? trade.to : trade.from;
              const otherIdx = allPlayers.findIndex(
                (p) => p.name === otherName,
              );

              return (
                <TradeItem
                  key={trade.id}
                  from={otherName || "?"}
                  to={player.name}
                  fromIndex={otherIdx >= 0 ? otherIdx : 0}
                  toIndex={playerIndex}
                  offering={isFromMe ? trade.requesting : trade.offering}
                  requesting={isFromMe ? trade.offering : trade.requesting}
                  message={trade.message}
                  status={trade.status as "accepted" | "rejected" | "pending"}
                  board={board}
                  colorMap={colorMap}
                />
              );
            })}
        </div>
      )}

      {/* Reuse existing BadgeList */}
      <BadgeList badges={badges} />

      {/* Reuse existing StatsRow */}
      <StatsRow
        propertyCount={ownedCount}
        houseCount={houses}
        hotelCount={hotels}
      />

      {/* Reuse existing ColorTracker */}
      <ColorTracker
        colorOrder={colorOrder}
        colorGroups={colorGroups}
        colorMap={colorMap}
        ownedIds={ownedIds}
      />

      {/* Reuse existing AllianceList */}
      {player.alliances && player.alliances.length > 0 && (
        <AllianceList alliances={player.alliances} />
      )}
    </div>
  );
}

function getActionState(
  player: PlayerView,
  isCurrentTurn: boolean,
  log: string[],
): { action: string } | null {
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
    if (lowerEntry.includes("bought")) return { action: "BOUGHT" };
    if (lowerEntry.includes("decided not to buy")) return { action: "SKIPPED" };
    if (lowerEntry.includes("paid") && lowerEntry.includes("rent"))
      return { action: "PAID RENT" };
    if (lowerEntry.includes("tax")) return { action: "PAID TAX" };
    if (
      lowerEntry.includes("goes to jail") ||
      lowerEntry.includes("sent to jail")
    )
      return { action: "JAILED" };
    if (lowerEntry.includes("passed go")) return { action: "PASSED GO" };
    if (lowerEntry.includes("built a")) return { action: "BUILT" };
    if (lowerEntry.includes("mortgaged")) return { action: "MORTGAGED" };
  }

  return null;
}
