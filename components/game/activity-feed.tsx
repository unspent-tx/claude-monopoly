"use client";

import React from "react";
import type { ChatMessageView, PlayerView, BoardSpaceView, ActionLogEntry } from "@/lib/monopoly/client-types";
import { getPropertyColor } from "./trade-item";
import { PlayerToken } from "./player-token";

interface ActivityFeedProps {
  log: string[];
  messages: ChatMessageView[];
  players: PlayerView[];
  playerColors: readonly string[];
  board: BoardSpaceView[];
  colorMap: Record<string, string>;
  actionLog: ActionLogEntry[];
}

const ACTION_STYLES: Record<string, { icon: string; label: string; className: string; show: boolean }> = {
  MURDER: { icon: "☠️", label: "murdered", className: "bg-red-900/60 text-red-200 font-bold animate-pulse", show: true },
  CHEATER_DETECTED: { icon: "🚨", label: "broke the rules", className: "bg-purple-900/50 text-purple-300", show: true },
  BUILD: { icon: "🏠", label: "built on", className: "text-green-400", show: true },
  build: { icon: "🏠", label: "built on", className: "text-green-400", show: true },
  buy: { icon: "💰", label: "bought", className: "text-yellow-400", show: true },
  TRADE_ACCEPTED: { icon: "🤝", label: "completed trade", className: "text-blue-400", show: true },
  TRADE_REJECTED: { icon: "❌", label: "rejected trade", className: "text-gray-500", show: true },
  MORTGAGE: { icon: "📉", label: "mortgaged", className: "text-orange-400", show: true },
  UNMORTGAGE: { icon: "📈", label: "unmortgaged", className: "text-green-400", show: true },
  GAME_CREATED: { icon: "🎲", label: "Game created", className: "text-cyan-400 font-bold", show: true },
  GAME_STARTED: { icon: "🎮", label: "Game started", className: "text-cyan-400 font-bold", show: true },
  PLAYER_JOINED: { icon: "👋", label: "joined", className: "text-gray-400", show: true },
  MESSAGE: { icon: "💬", label: "sent message", className: "text-blue-300", show: true },
  pay_jail: { icon: "🔓", label: "paid bail", className: "text-yellow-400", show: true },
};

function getActionStyle(action: string) {
  return ACTION_STYLES[action] || { icon: "•", label: action.toLowerCase(), className: "text-gray-500", show: false };
}

export function ActivityFeed({ log, messages, players, playerColors, board, colorMap, actionLog }: ActivityFeedProps) {
  // Get all property names
  const propertyNames = board
    .filter((s) => s.property?.color)
    .map((s) => s.name)
    .sort((a, b) => b.length - a.length); // longest first to avoid partial matches

  // Format log entry with colored property names
  const formatLogEntry = (entry: string) => {
    const parts: React.ReactNode[] = [];
    let remaining = entry;
    let key = 0;

    for (const propName of propertyNames) {
      if (remaining.includes(propName)) {
        const color = getPropertyColor(propName, board, colorMap);
        const [before, ...after] = remaining.split(propName);
        if (before) parts.push(<span key={key++}>{before}</span>);
        parts.push(
          <span key={key++} className="font-bold" style={{ color: color || undefined }}>
            {propName}
          </span>
        );
        remaining = after.join(propName);
      }
    }
    if (remaining) parts.push(<span key={key++}>{remaining}</span>);

    return parts.length > 0 ? parts : entry;
  };

  return (
    <div className="flex flex-col h-full bg-black/50 overflow-hidden">
      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-500 px-2 py-1 border-b border-white/10">
        Activity
      </div>
      <div className="flex-1 overflow-y-auto text-[11px] font-mono">
        {/* Action Log - styled by action type */}
        {[...actionLog].reverse().map((entry, i) => {
          const style = getActionStyle(entry.action);
          if (!style.show) return null;
          return (
            <div key={`action-${i}`} className={`px-2 py-1 border-b border-white/5 ${style.className}`}>
              {style.icon} <span className="font-bold">{entry.player}</span> {style.label}
              {entry.victim ? <span className="font-bold"> {String(entry.victim)}</span> : null}
              {entry.property ? <span> {String(entry.property)}</span> : null}
            </div>
          );
        })}

        {/* Messages */}
        {messages.length > 0 && (
          <div className="border-b border-white/5">
            {[...messages].reverse().map((msg, i) => {
              const fromIdx = players.findIndex((p) => p.name === msg.from);
              const toIdx = players.findIndex((p) => p.name === msg.to);
              return (
                <div key={`msg-${i}`} className="px-2 py-1.5 border-b border-white/5 hover:bg-white/5">
                  <div className="flex flex-wrap items-center gap-1 text-[10px]">
                    <span className="whitespace-nowrap" style={{ color: playerColors[fromIdx] }}>
                      <PlayerToken playerIndex={fromIdx} size="sm" /> {msg.from}
                    </span>
                    <span className="text-gray-500">→</span>
                    <span className="whitespace-nowrap" style={{ color: playerColors[toIdx] }}>
                      <PlayerToken playerIndex={toIdx >= 0 ? toIdx : 0} size="sm" /> {msg.to || "ALL"}
                    </span>
                    {msg.private && <span className="text-gray-600">[DM]</span>}
                  </div>
                  <div className="text-gray-300 mt-0.5">"{msg.message}"</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Logs */}
        {[...log].reverse().map((entry, i) => (
          <div key={`log-${i}`} className="px-2 py-0.5 border-b border-white/5 text-gray-500">
            {formatLogEntry(entry)}
          </div>
        ))}

        {log.length === 0 && messages.length === 0 && actionLog.length === 0 && (
          <div className="px-2 py-4 text-gray-600 italic text-center">No activity yet</div>
        )}
      </div>
    </div>
  );
}
