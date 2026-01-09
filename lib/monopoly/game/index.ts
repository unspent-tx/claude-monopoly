// Types
export type {
  Alliance,
  Player,
  TradeOffer,
  ChatMessage,
  GameState,
  MoveAction,
  MoveResult,
  TradeRequest,
} from "./types";

// Crypto utilities
export { hashKey, enc, dec, encrypt, decrypt } from "./crypto";

// Persistence
export {
  ensureDataDir,
  getGameFilePath,
  getLogFilePath,
  getTurnFilePath,
  saveGame,
  loadGame,
  appendToLog,
  loadAllGames,
  writeTurnFile,
} from "./persistence";

// Utilities
export {
  generateId,
  rollDice,
  getCurrentPlayer,
  addLog,
  verifySecretKey,
  verifyAdminKey,
} from "./utils";

// Rent calculation
export { calculateRent, ownsMonopoly, canBuildOn } from "./rent";

// Bankruptcy
export { checkBankruptcy } from "./bankruptcy";

// Turn management
export { notifyTurn, nextTurn, handleLanding } from "./turns";
export type { LandingResult } from "./turns";

// Core game functions
export { createGame, getGame, listGames, joinGame, startGame } from "./core";

// Move handling
export { makeMove } from "./moves";

// Trading
export { proposeTrade, respondToTrade } from "./trading";

// Messaging
export { sendMessage, reactToMessage, markWinner } from "./messaging";

// Strategy and alliances
export {
  updateStrategyNotes,
  getStrategyNotes,
  updateAlliance,
  getAlliances,
} from "./strategy";

// Game view
export { getGameView } from "./view";
