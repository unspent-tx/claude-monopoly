"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import GameBoard from "./GameBoard";
import type { GameStateView } from "@/lib/monopoly/client-types";

interface ApiLogEntry {
  timestamp: string;
  method: string;
  path: string;
  params?: Record<string, string>;
  body?: {
    action?: string;
    message?: string;
    strategyNotes?: string;
    toPlayerName?: string;
    playerId?: string;
    [key: string]: unknown;
  };
}

function BoardPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlGameId = searchParams.get("id") || "";
  const adminKey = searchParams.get("adminKey") || "";

  const [gameId, setGameId] = useState(urlGameId);
  const [inputGameId, setInputGameId] = useState(urlGameId);
  const [gameState, setGameState] = useState<GameStateView | null>(null);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [apiLog, setApiLog] = useState<ApiLogEntry[]>([]);
  const [showApiLog, setShowApiLog] = useState(true);

  useEffect(() => {
    if (urlGameId && urlGameId !== gameId) {
      setGameId(urlGameId);
      setInputGameId(urlGameId);
    }
  }, [urlGameId]);

  const fetchGameState = async (id: string) => {
    try {
      const url = adminKey
        ? `/api/game/board?id=${id}&adminKey=${adminKey}`
        : `/api/game/board?id=${id}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setGameState(null);
      } else {
        setError("");
        setGameState(data);
      }
    } catch {
      setError("Failed to fetch game state");
    }
  };

  const fetchApiLog = async (id: string) => {
    try {
      const res = await fetch(`/api/game/api-log?gameId=${id}&limit=100`);
      const data = await res.json();
      if (data.entries) {
        setApiLog(data.entries);
      }
    } catch {
      // Ignore errors
    }
  };

  useEffect(() => {
    if (!gameId) return;

    fetchGameState(gameId);
    fetchApiLog(gameId);

    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchGameState(gameId);
        fetchApiLog(gameId);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameId, autoRefresh, adminKey]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = inputGameId.trim();
    setGameId(newId);
    const params = new URLSearchParams();
    params.set("id", newId);
    if (adminKey) params.set("adminKey", adminKey);
    router.push(`/board?${params.toString()}`);
  };

  return (
    <div className="min-h-screen p-4">
      <h1 className="text-2xl font-bold mb-4">Game Board</h1>

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <input
          type="text"
          value={inputGameId}
          onChange={(e) => setInputGameId(e.target.value)}
          placeholder="Enter Game ID"
          className="input-default"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white"
        >
          Load Game
        </button>
        <label className="flex items-center gap-2 ml-4">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          Auto-refresh
        </label>
        <label className="flex items-center gap-2 ml-4">
          <input
            type="checkbox"
            checked={showApiLog}
            onChange={(e) => setShowApiLog(e.target.checked)}
          />
          API Log
        </label>
      </form>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {gameState && <GameBoard state={gameState} />}

      {!gameState && !error && gameId && (
        <p className="text-gray-400">Loading...</p>
      )}

      {!gameId && (
        <p className="text-gray-400">Enter a game ID to view the board</p>
      )}

      {/* API Call Log */}
      {showApiLog && gameId && apiLog.length > 0 && (
        <div className="mt-4 panel-neutral">
          <h2 className="text-lg font-bold mb-3 text-cyan-400">
            API Call Log ({apiLog.length} calls)
          </h2>
          <div className="max-h-96 overflow-y-auto space-y-2 font-mono text-xs">
            {[...apiLog].reverse().map((entry, i) => {
              const time = new Date(entry.timestamp).toLocaleTimeString();
              const methodColors: Record<string, string> = {
                GET: "text-green-400",
                POST: "text-yellow-400",
                DELETE: "text-red-400",
              };
              const pathShort = entry.path.replace("/api/game/", "");
              const playerName = gameState?.players.find(
                (p) =>
                  p.id === entry.body?.playerId ||
                  p.id === entry.params?.playerId,
              )?.name;
              if (pathShort === "board") return null;

              return (
                <div
                  key={i}
                  className="flex gap-2 items-start py-1 border-b border-gray-800"
                >
                  <span className="text-gray-500 w-20 shrink-0">{time}</span>
                  <span
                    className={`w-12 shrink-0 font-bold ${methodColors[entry.method] || "text-gray-400"}`}
                  >
                    {entry.method}
                  </span>
                  <span className="text-purple-400 w-32 shrink-0">
                    {pathShort}
                  </span>
                  {playerName && (
                    <span className="text-orange-400 w-28 shrink-0">
                      [{playerName}]
                    </span>
                  )}
                  <span className="text-gray-300 truncate">
                    {entry.body && Object.keys(entry.body).length > 0 && (
                      <span>
                        {entry.body.action && (
                          <span className="text-blue-400">
                            {String(entry.body.action)}{" "}
                          </span>
                        )}
                        {entry.body.message && (
                          <span className="text-gray-400">
                            "{String(entry.body.message).substring(0, 50)}"
                          </span>
                        )}
                        {entry.body.strategyNotes && (
                          <span className="text-yellow-400">
                            notes: "
                            {String(entry.body.strategyNotes).substring(0, 40)}
                            ..."
                          </span>
                        )}
                        {entry.body.toPlayerName && (
                          <span className="text-pink-400">
                            to: {String(entry.body.toPlayerName)}
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BoardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-400">Loading...</div>}>
      <BoardPageContent />
    </Suspense>
  );
}
