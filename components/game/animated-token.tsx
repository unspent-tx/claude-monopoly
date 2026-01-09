"use client";

import { getSpaceGridPosition, CELL_WIDTH_PERCENT, CELL_HEIGHT_PERCENT } from "@/lib/monopoly/grid";
import type { PlayerView } from "@/lib/monopoly/client-types";
import { useAnimatedPosition } from "@/app/board/hooks/useAnimatedPosition";
import { PlayerToken } from "./player-token";

interface AnimatedTokenProps {
  player: PlayerView;
  playerIndex: number;
  isCurrentTurn: boolean;
}

export function AnimatedToken({ player, playerIndex, isCurrentTurn }: AnimatedTokenProps) {
  const displayPosition = useAnimatedPosition(player.position, player.id);
  const pos = getSpaceGridPosition(displayPosition);
  const offsetX = (playerIndex % 2) * 25 - 12;
  const offsetY = Math.floor(playerIndex / 2) * 25 - 12;
  const isBankrupt = player.bankrupt;

  const baseStyle = {
    left: `calc(${pos.col * CELL_WIDTH_PERCENT + CELL_WIDTH_PERCENT / 2}% + ${offsetX}px)`,
    top: `calc(${pos.row * CELL_HEIGHT_PERCENT + CELL_HEIGHT_PERCENT / 2}% + ${offsetY}px)`,
    transform: "translate(-50%, -50%)",
  };

  if (isBankrupt) {
    return (
      <div
        className="absolute token-death"
        style={{
          ...baseStyle,
          fontSize: "2rem",
          zIndex: 5,
        }}
        title={`${player.name} (ELIMINATED)`}
      >
        💀
      </div>
    );
  }

  return (
    <div
      className={`absolute transition-all duration-100 ease-linear ${isCurrentTurn ? "animate-pulse" : ""}`}
      style={{
        ...baseStyle,
        zIndex: isCurrentTurn ? 20 : 10,
      }}
      title={player.name}
    >
      <PlayerToken
        playerIndex={playerIndex}
        isActive={isCurrentTurn}
        size="lg"
      />
    </div>
  );
}
