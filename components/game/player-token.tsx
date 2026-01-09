"use client";

import { PLAYER_COLORS, PLAYER_TOKENS } from "@/lib/monopoly/board";

interface PlayerTokenProps {
  playerIndex: number;
  isActive?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: "1rem",
  md: "1.5rem",
  lg: "2rem",
};

export function PlayerToken({
  playerIndex,
  isActive = false,
  size = "md",
  className = "",
}: PlayerTokenProps) {
  const token = PLAYER_TOKENS[playerIndex] || "?";
  const color = PLAYER_COLORS[playerIndex] || "#fff";
  const fontSize = SIZES[size];

  return (
    <span
      className={className}
      style={{
        fontSize,
        // Active: filled with player color. Inactive: white stroke only
        color: isActive ? color : "transparent",
        WebkitTextStroke: isActive ? "none" : "1.5px white",
        textShadow: isActive
          ? `0 0 8px ${color}40`
          : "0 1px 2px rgba(0,0,0,0.5)",
        lineHeight: 1,
      }}
    >
      {token}
    </span>
  );
}
