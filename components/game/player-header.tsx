import { Dice } from "../ui/dice";
import { ActionDisplay } from "./action-display";
import { PlayerToken } from "./player-token";

type PlayerHeaderProps = {
  name: string;
  money: number;
  playerIndex: number;
  isCurrentTurn: boolean;
  lastRoll: [number, number] | null;
  actionState: {
    action: string;
  } | null;
};

export function PlayerHeader({
  name,
  money,
  playerIndex,
  isCurrentTurn,
  lastRoll,
  actionState,
}: PlayerHeaderProps) {
  return (
    <div className="player-header">
      <div className="player-header__identity">
        <span className="player-header__token">
          <PlayerToken playerIndex={playerIndex} isActive={isCurrentTurn} size="md" />
        </span>
        <span className="player-header__name">{name}</span>
      </div>
      <div className="player-header__score">${money.toLocaleString()}</div>
      {/* Reuse existing ActionDisplay */}
      {isCurrentTurn && actionState && (
        <ActionDisplay action={actionState.action} />
      )}

      {isCurrentTurn && lastRoll && <Dice roll={lastRoll} />}
    </div>
  );
}
