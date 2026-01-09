// Client-safe types - what the API returns (no secrets)
// These match the shape returned by getGameView()

export interface AllianceView {
  playerName: string;
  status: "ally" | "enemy" | "neutral" | "target" | "temporary_ally" | "betrayed";
  note?: string;
}

export interface PlayerView {
  id: string;
  name: string;
  money: number;
  position: number;
  positionName: string;
  inJail: boolean;
  bankrupt: boolean;
  isYou: boolean;
  tradesCompleted: number;
  properties: string[];
  strategyNotes?: string;
  alliances?: AllianceView[];
  whisper?: string;
}

export interface BoardSpaceView {
  id: number;
  name: string;
  type: string;
  property?: {
    name: string;
    price: number;
    rent: number;
    rent1: number;
    rent2: number;
    rent3: number;
    rent4: number;
    rentHotel: number;
    houseCost: number;
    color: string;
  };
  owner: string | null;
  houses: number;
  mortgaged: boolean;
  currentRent: number;
}

export interface ChatMessageView {
  id: string;
  from: string;
  to: string;
  message: string;
  private: boolean;
  reactions: { emoji: string; playerName: string }[];
  timestamp?: number;
}

export interface TradeOfferView {
  id: string;
  from: string;
  to: string;
  offering: {
    properties: string[];
    money: number;
  };
  requesting: {
    properties: string[];
    money: number;
  };
  message: string;
  isToYou?: boolean;
}

export interface TradeHistoryView extends TradeOfferView {
  status: "pending" | "accepted" | "rejected" | "countered";
}

export interface ActionLogEntry {
  timestamp: string;
  action: string;
  player?: string;
  [key: string]: unknown;
}

export interface GameStateView {
  id: string;
  phase: "waiting" | "playing" | "finished";
  players: PlayerView[];
  currentTurn: string | null;
  isYourTurn: boolean;
  turnPhase: "roll" | "action" | "done";
  lastRoll: [number, number] | null;
  winner: string | null;
  log: string[];
  board: BoardSpaceView[];
  pendingTrades: TradeOfferView[];
  tradeHistory: TradeHistoryView[];
  recentMessages: ChatMessageView[];
  cheaters: string[];
  actionLog: ActionLogEntry[];
  whisper?: string;
}
