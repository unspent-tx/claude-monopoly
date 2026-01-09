"use client";

import React from "react";
import {
  COLOR_GROUPS,
  COLOR_MAP,
  COLOR_ORDER,
  PLAYER_COLORS,
} from "@/lib/monopoly/board";
import type { GameStateView, BoardSpaceView } from "@/lib/monopoly/client-types";
import {
  StatusBar,
  Logo,
  SpaceCell,
  ShamePanel,
  AnimatedToken,
  PlayerQuadrant,
  ActivityFeed,
  DiceRollDisplay,
} from "@/components";

export default function GameBoard({ state }: { state: GameStateView }) {
  const top = state.board.slice(20, 31);
  const left = state.board.slice(11, 20).reverse();
  const right = state.board.slice(31, 40);
  const bottom = state.board.slice(0, 11).reverse();

  const getSpaceColor = (space: BoardSpaceView): string | null => {
    if (space.property) {
      return COLOR_MAP[space.property.color] || null;
    }
    // Special spaces get their type color
    return COLOR_MAP[space.type] || null;
  };

  // Determine action type for a space based on current turn state
  const getActionType = (space: BoardSpaceView): "buy" | "rent" | "tax" | "jail" | null => {
    const currentPlayer = state.players.find((p) => p.name === state.currentTurn);
    if (!currentPlayer || currentPlayer.position !== space.id) return null;

    // Go to jail - always highlight when standing here
    if (space.type === "go_to_jail") return "jail";

    // Tax spaces - always highlight when standing here
    if (space.type === "tax") return "tax";

    // Property spaces
    if (space.property) {
      // Can buy - only during "action" phase
      if (!space.owner && state.turnPhase === "action") return "buy";
      // On someone else's property - highlight for rent (even during roll/done)
      if (space.owner && space.owner !== currentPlayer.name && !space.mortgaged) return "rent";
    }

    return null;
  };

  const renderSpaceCell = (space: BoardSpaceView) => {
    const ownerIdx = state.players.findIndex((p) => p.name === space.owner);

    return (
      <SpaceCell
        key={space.id}
        name={space.name}
        spaceId={space.id}
        colorBand={getSpaceColor(space)}
        mortgaged={space.mortgaged}
        houses={space.houses}
        price={space.property?.price}
        rent={space.currentRent}
        ownerIndex={ownerIdx >= 0 ? ownerIdx : null}
        actionType={getActionType(space)}
      />
    );
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <StatusBar
        gameId={state.id}
        phase={state.phase}
        currentTurn={state.currentTurn}
        turnPhase={state.turnPhase}
        lastRoll={state.lastRoll}
        winner={state.winner}
      />

      <div className="flex gap-4 flex-1 min-h-0 px-2 pb-2 overflow-hidden">
        <div className="flex-1 min-w-0 border border-stone-700 flex flex-col relative overflow-hidden bg-stone-900">
          {/* Animated Token Overlay */}
          <div className="absolute inset-0 pointer-events-none z-10">
            {state.players.map((player, idx) => (
              <AnimatedToken
                key={player.id}
                player={player}
                playerIndex={idx}
                isCurrentTurn={player.name === state.currentTurn}
              />
            ))}
          </div>

          {/* Top row */}
          <div className="grid grid-cols-11 gap-0 border-b border-stone-700 shrink-0">
            {top.map(renderSpaceCell)}
          </div>

          {/* Middle section */}
          <div className="flex flex-1 min-h-0">
            {/* Left column */}
            <div className="w-[9.09%] flex flex-col">
              {left.map((space) => (
                <div key={space.id} className="flex-1 min-h-0">
                  {renderSpaceCell(space)}
                </div>
              ))}
            </div>

            {/* Center area - 2x2 Player Quadrants */}
            <div className="flex-1 min-w-0 bg-stone-950 border-x border-stone-800 flex flex-col overflow-hidden relative">
              <Logo />

              {/* Dice Roll Overlay */}
              {state.lastRoll && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                  <DiceRollDisplay
                    currentTurn={state.currentTurn}
                    lastRoll={state.lastRoll}
                    playerIndex={state.players.findIndex(p => p.name === state.currentTurn)}
                  />
                </div>
              )}

              {/* 2x2 Grid of Player Quadrants */}
              <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-px bg-stone-800 min-h-0">
                {state.players.slice(0, 4).map((player, idx) => {
                  const playerTrades = (state.tradeHistory || []).filter(
                    (t) => t.from === player.name || t.to === player.name
                  );

                  return (
                    <PlayerQuadrant
                      key={player.id}
                      player={player}
                      playerIndex={idx}
                      isCurrentTurn={state.currentTurn === player.name}
                      lastRoll={state.lastRoll}
                      turnPhase={state.turnPhase}
                      board={state.board}
                      log={state.log}
                      trades={playerTrades}
                      playerColors={PLAYER_COLORS}
                      colorOrder={COLOR_ORDER}
                      colorGroups={COLOR_GROUPS}
                      colorMap={COLOR_MAP}
                      allPlayers={state.players}
                    />
                  );
                })}
              </div>
            </div>

            {/* Right column */}
            <div className="w-[9.09%] flex flex-col">
              {right.map((space) => (
                <div key={space.id} className="flex-1 min-h-0">
                  {renderSpaceCell(space)}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-11 gap-0 border-t border-stone-700 shrink-0">
            {bottom.map(renderSpaceCell)}
          </div>
        </div>

        {/* Activity Sidebar */}
        <div className="w-64 shrink-0 flex flex-col min-h-0">
          <ActivityFeed
            log={state.log}
            messages={state.recentMessages || []}
            players={state.players}
            playerColors={PLAYER_COLORS}
            board={state.board}
            colorMap={COLOR_MAP}
            actionLog={state.actionLog || []}
          />
        </div>

        {state.cheaters && state.cheaters.length > 0 && (
          <ShamePanel cheaters={state.cheaters} />
        )}
      </div>
    </div>
  );
}
