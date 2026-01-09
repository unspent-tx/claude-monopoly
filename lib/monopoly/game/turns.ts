import { BOARD, INCOME_TAX, LUXURY_TAX } from "../board";
import type { GameState, Player } from "./types";
import { writeTurnFile } from "./persistence";
import { addLog } from "./utils";
import { calculateRent } from "./rent";
import { checkBankruptcy } from "./bankruptcy";

export function notifyTurn(gameId: string, player: Player) {
  writeTurnFile(gameId, player.id, player.name);
}

export function nextTurn(game: GameState) {
  const activePlayers = game.players.filter((p) => !p.bankrupt);
  if (activePlayers.length <= 1) return;

  do {
    game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
  } while (game.players[game.currentPlayerIndex].bankrupt);

  game.turnPhase = "roll";
  game.lastRoll = null;
  const nextPlayer = game.players[game.currentPlayerIndex];
  addLog(game, `${nextPlayer.name}'s turn.`);

  notifyTurn(game.id, nextPlayer);
}

export interface LandingResult {
  handled: boolean;
  message?: string;
  details?: object;
}

export function handleLanding(game: GameState, player: Player): LandingResult {
  const space = BOARD[player.position];

  // Handle special spaces
  if (space.type === "go_to_jail") {
    player.position = 10;
    player.inJail = true;
    player.jailTurns = 0;
    addLog(game, `${player.name} goes to jail!`);
    game.turnPhase = "done";
    return { handled: true, message: "Go to jail!" };
  }

  if (space.type === "tax") {
    const tax = space.id === 4 ? INCOME_TAX : LUXURY_TAX;
    player.money -= tax;
    addLog(game, `${player.name} paid $${tax} in taxes.`);
    checkBankruptcy(game, player);
    game.turnPhase = "done";
    return { handled: true, message: `Paid $${tax} tax`, details: { tax } };
  }

  // Property space
  if (space.property) {
    const ownerId = game.properties[space.id];
    if (ownerId && ownerId !== player.id) {
      // Pay rent
      const owner = game.players.find((p) => p.id === ownerId);
      if (owner && !owner.bankrupt) {
        const rent = calculateRent(game, space, ownerId);
        const houseCount = game.houses?.[space.id] || 0;
        player.money -= rent;

        // Check if owner has a sponsor debt - 50% of rent goes to sponsor
        let ownerShare = rent;
        let sponsorShare = 0;
        let sponsorName: string | null = null;
        if (owner.sponsorId && owner.debtToSponsor && owner.debtToSponsor > 0) {
          const sponsor = game.players.find((p) => p.id === owner.sponsorId);
          if (sponsor && !sponsor.bankrupt) {
            sponsorName = sponsor.name;
            sponsorShare = Math.min(Math.floor(rent / 2), owner.debtToSponsor);
            ownerShare = rent - sponsorShare;
            owner.debtToSponsor -= sponsorShare;
            sponsor.money += sponsorShare;

            if (owner.debtToSponsor <= 0) {
              addLog(game, `💰 ${owner.name} has paid off their debt to ${sponsor.name}!`);
              owner.sponsorId = undefined;
              owner.debtToSponsor = undefined;
            }
          }
        }

        owner.money += ownerShare;
        const houseInfo =
          houseCount > 0
            ? ` (${houseCount === 5 ? "hotel" : houseCount + " houses"})`
            : "";

        if (sponsorShare > 0 && sponsorName) {
          addLog(game, `${player.name} paid $${rent} rent${houseInfo}. ${owner.name} keeps $${ownerShare}, $${sponsorShare} goes to ${sponsorName}.`);
        } else {
          addLog(game, `${player.name} paid $${rent} rent${houseInfo} to ${owner.name}.`);
        }
        checkBankruptcy(game, player);
      }
      game.turnPhase = "done";
      return { handled: false };
    } else if (!ownerId) {
      // Can buy
      game.turnPhase = "action";
      return {
        handled: true,
        message: `Landed on ${space.name}. Buy for $${space.property.price} or skip.`,
        details: { space: space.name, price: space.property.price },
      };
    } else {
      // Own property
      game.turnPhase = "done";
      return { handled: false };
    }
  } else {
    game.turnPhase = "done";
    return { handled: false };
  }
}
