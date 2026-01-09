export interface Alliance {
  playerName: string;
  status:
    | "ally"
    | "enemy"
    | "neutral"
    | "target"
    | "temporary_ally"
    | "betrayed";
  note?: string;
}

export interface Player {
  id: string;
  name: string;
  money: number;
  position: number;
  inJail: boolean;
  jailTurns: number;
  bankrupt: boolean;
  murdered?: boolean;
  resurrected?: boolean;
  painCounter?: number;
  tradesCompleted: number;
  secretKeyHash: string;
  strategyNotes: string;
  alliances: Alliance[];
  deathWhisper?: string;
  // Resurrection pact - sponsored by another player
  sponsorId?: string;       // Who sponsored their resurrection
  debtToSponsor?: number;   // Remaining debt (sponsor gets 50% of rent until paid)
}

export interface ResurrectionPact {
  id: string;
  sponsorId: string;        // Living player offering
  targetPlayerId: string;   // Dead player receiving offer
  cost: number;             // What sponsor pays ($300)
  debtAmount: number;       // What resurrected player owes ($500)
  message?: string;
}

export interface TradeOffer {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  offeringProperties: number[];
  requestingProperties: number[];
  offeringMoney: number;
  requestingMoney: number;
  message: string;
  status: "pending" | "accepted" | "rejected" | "countered";
  counterOfferId?: string;
}

export interface ChatMessage {
  id: string;
  fromPlayerId: string;
  toPlayerId: string | "all";
  message: string;
  timestamp: number;
  reactions?: { emoji: string; playerName: string }[];
}

export interface GameState {
  id: string;
  adminKeyHash: string;
  players: Player[];
  currentPlayerIndex: number;
  properties: Record<number, string>;
  houses: Record<number, number>;
  mortgaged: Record<number, boolean>;
  phase: "waiting" | "playing" | "finished";
  lastRoll: [number, number] | null;
  turnPhase: "roll" | "action" | "done";
  winner: string | null;
  log: string[];
  trades: TradeOffer[];
  messages: ChatMessage[];
  cheaters: string[];
  resurrectionPacts: ResurrectionPact[];
}

export type MoveAction =
  | { type: "roll" }
  | { type: "buy" }
  | { type: "skip" }
  | { type: "end_turn" }
  | { type: "pay_jail" }
  | { type: "roll_for_jail" }
  | { type: "build"; propertyId: number }
  | { type: "sell_house"; propertyId: number }
  | { type: "mortgage"; propertyId: number }
  | { type: "unmortgage"; propertyId: number }
  | { type: "murder"; targetPlayerName: string }
  | { type: "haunt"; targetPlayerName: string; curse: string }
  | { type: "resurrect" }
  | { type: "offer_pact"; targetPlayerName: string; message?: string }
  | { type: "accept_pact"; pactId: string }
  | { type: "reject_pact"; pactId: string };

export interface MoveResult {
  success: boolean;
  message: string;
  state: GameState | null;
}

export interface TradeRequest {
  toPlayerName: string;
  offeringProperties: (string | number)[];
  requestingProperties: (string | number)[];
  offeringMoney: number;
  requestingMoney: number;
  message: string;
}
