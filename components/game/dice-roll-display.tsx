"use client";

import { useState, useEffect, useRef } from "react";
import { PlayerToken } from "./player-token";
import { PLAYER_COLORS } from "@/lib/monopoly/board";

type DiceRollDisplayProps = {
  currentTurn: string | null;
  lastRoll: [number, number] | null;
  playerIndex: number;
};

const DICE_FACES = [1, 2, 3, 4, 5, 6];

// Dice pip patterns for each face
function DiceFace({ value, size = 48 }: { value: number; size?: number }) {
  const dotSize = size / 6;
  const positions: Record<number, [number, number][]> = {
    1: [[0.5, 0.5]],
    2: [[0.25, 0.25], [0.75, 0.75]],
    3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]],
    5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
    6: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.5], [0.75, 0.5], [0.25, 0.75], [0.75, 0.75]],
  };

  return (
    <div
      className="bg-white relative"
      style={{ width: size, height: size }}
    >
      {positions[value]?.map(([x, y], i) => (
        <div
          key={i}
          className="absolute bg-stone-900 rounded-full"
          style={{
            width: dotSize,
            height: dotSize,
            left: x * size - dotSize / 2,
            top: y * size - dotSize / 2,
          }}
        />
      ))}
    </div>
  );
}

function AnimatedDie({
  finalValue,
  isRolling,
  delay = 0
}: {
  finalValue: number;
  isRolling: boolean;
  delay?: number;
}) {
  const [displayValue, setDisplayValue] = useState(finalValue);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!isRolling) {
      setDisplayValue(finalValue);
      setRotation(0);
      return;
    }

    let frame = 0;
    const totalFrames = 18 + Math.floor(delay / 40);

    const interval = setInterval(() => {
      if (frame < totalFrames) {
        setDisplayValue(DICE_FACES[Math.floor(Math.random() * 6)]);
        setRotation(Math.random() * 30 - 15);
        frame++;
      } else {
        setDisplayValue(finalValue);
        setRotation(0);
        clearInterval(interval);
      }
    }, 60);

    return () => clearInterval(interval);
  }, [isRolling, finalValue, delay]);

  return (
    <div
      className="shadow-xl transition-transform duration-75"
      style={{
        transform: isRolling
          ? `rotate(${rotation}deg) scale(${0.9 + Math.random() * 0.2})`
          : "rotate(0deg) scale(1)",
      }}
    >
      <DiceFace value={displayValue} size={56} />
    </div>
  );
}

export function DiceRollDisplay({
  currentTurn,
  lastRoll,
  playerIndex,
}: DiceRollDisplayProps) {
  const playerColor = PLAYER_COLORS[playerIndex] || "#fff";
  const [isRolling, setIsRolling] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [shake, setShake] = useState(false);
  const prevRollRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastRoll) return;

    const rollKey = `${lastRoll[0]}-${lastRoll[1]}-${currentTurn}`;

    if (prevRollRef.current !== rollKey) {
      prevRollRef.current = rollKey;

      // Start rolling animation
      setIsRolling(true);
      setShowResult(false);
      setShake(true);

      // Stop rolling after animation
      setTimeout(() => {
        setIsRolling(false);
        setShake(false);
        setShowResult(true);
      }, 1200);

      // Hide result after showing
      setTimeout(() => {
        setShowResult(false);
      }, 3200);
    }
  }, [lastRoll, currentTurn]);

  if (!lastRoll || !currentTurn) return null;

  const total = lastRoll[0] + lastRoll[1];
  const isDoubles = lastRoll[0] === lastRoll[1];

  return (
    <div className={`
      flex flex-col items-center gap-4 p-5 bg-stone-900/95 border border-stone-700
      transition-all duration-300
      ${isRolling || showResult ? "opacity-100" : "opacity-0"}
    `}>
      {/* Player info */}
      <div className="flex items-center gap-2">
        <PlayerToken playerIndex={playerIndex} isActive={true} size="lg" />
        <span className="text-lg font-bold" style={{ color: playerColor }}>{currentTurn}</span>
        <span className="t-muted">{isRolling ? "rolling..." : "rolled!"}</span>
      </div>

      {/* Dice */}
      <div
        className={`flex gap-5 ${shake ? "animate-shake" : ""}`}
        style={{
          animation: shake ? "shake 0.1s linear infinite" : "none",
        }}
      >
        <AnimatedDie finalValue={lastRoll[0]} isRolling={isRolling} delay={0} />
        <AnimatedDie finalValue={lastRoll[1]} isRolling={isRolling} delay={80} />
      </div>

      {/* Result */}
      <div className={`
        text-center transition-opacity duration-300
        ${showResult && !isRolling ? "opacity-100" : "opacity-0"}
      `}>
        <div className="text-3xl font-black text-white">{total}</div>
        {isDoubles && (
          <div className="text-sm font-bold text-yellow-400 animate-pulse">DOUBLES!</div>
        )}
      </div>
    </div>
  );
}
