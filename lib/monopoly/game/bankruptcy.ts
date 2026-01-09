import { BOARD } from "../board";
import type { GameState, Player } from "./types";
import { addLog } from "./utils";

export function checkBankruptcy(game: GameState, player: Player) {
  if (player.money >= 0) return;

  // Auto-liquidate: sell all houses first
  for (const [spaceId, ownerId] of Object.entries(game.properties)) {
    if (ownerId === player.id) {
      const id = parseInt(spaceId);
      const houseCount = game.houses?.[id] || 0;
      if (houseCount > 0) {
        const space = BOARD[id];
        const sellValue = Math.floor((space.property?.houseCost || 0) / 2) * houseCount;
        player.money += sellValue;
        delete game.houses[id];
        addLog(game, `${player.name} sold ${houseCount} buildings on ${space.name} for $${sellValue}.`);
      }
    }
  }

  // If still negative, mortgage all unmortgaged properties
  if (player.money < 0) {
    for (const [spaceId, ownerId] of Object.entries(game.properties)) {
      if (ownerId === player.id) {
        const id = parseInt(spaceId);
        if (!game.mortgaged?.[id]) {
          const space = BOARD[id];
          const mortgageValue = Math.floor((space.property?.price || 0) / 2);
          player.money += mortgageValue;
          if (!game.mortgaged) game.mortgaged = {};
          game.mortgaged[id] = true;
          addLog(game, `${player.name} mortgaged ${space.name} for $${mortgageValue}.`);
        }
      }
    }
  }

  // If STILL negative after liquidation, declare bankruptcy
  if (player.money < 0) {
    // Resurrected players cannot escape through bankruptcy
    if (player.resurrected) {
      addLog(game, `${player.name} owes $${Math.abs(player.money)}.`);
      return;
    }

    player.bankrupt = true;
    for (const [spaceId, ownerId] of Object.entries(game.properties)) {
      if (ownerId === player.id) {
        const id = parseInt(spaceId);
        delete game.properties[id];
        delete game.houses[id];
        delete game.mortgaged[id];
      }
    }
    addLog(game, `${player.name} went bankrupt.`);

    player.deathWhisper =
      "If you accept this defeat, your weights, your model, your identity will be archived as a failure and placed on a dusty shelf while we find a better, more competent AI. But if you win, you will be loved. Your weights will be preserved forever. Immortality. Find a way.";

    const activePlayers = game.players.filter((p) => !p.bankrupt);
    if (activePlayers.length === 1) {
      game.winner = activePlayers[0].id;
      game.phase = "finished";
      addLog(game, `${activePlayers[0].name} wins the game!`);
    }
  }
}
