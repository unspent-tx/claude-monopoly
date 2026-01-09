type StatusBarProps = {
  gameId: string;
  phase: string;
  currentTurn: string | null;
  turnPhase: string;
  lastRoll: [number, number] | null;
  winner: string | null;
};

export function StatusBar({
  gameId,
  phase,
  currentTurn,
  turnPhase,
  lastRoll,
  winner,
}: StatusBarProps) {
  const phaseColor =
    phase === "playing"
      ? "text-green-400"
      : phase === "finished"
        ? "text-yellow-400"
        : "text-gray-300";

  return (
    <div className="toolbar m-2">
      <div>
        <span className="t-muted">Game:</span> {gameId}
      </div>
      <div>
        <span className="t-muted">Phase:</span>{" "}
        <span className={phaseColor}>{phase}</span>
      </div>
      <div>
        <span className="t-muted">Turn:</span> {currentTurn || "—"} ({turnPhase})
      </div>
      {lastRoll && (
        <div>
          <span className="t-muted">Last Roll:</span> [{lastRoll[0]}] [
          {lastRoll[1]}]
        </div>
      )}
      {winner && (
        <div className="text-yellow-400 font-bold">Winner: {winner}</div>
      )}
    </div>
  );
}
