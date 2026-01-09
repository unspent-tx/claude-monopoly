import { BOARD, GO_SALARY, COLOR_GROUPS } from "../board";
import type { GameState, MoveAction, MoveResult } from "./types";
import { saveGame, appendToLog } from "./persistence";
import { getCurrentPlayer, addLog, rollDice, verifySecretKey, generateId } from "./utils";
import { canBuildOn } from "./rent";
import { checkBankruptcy } from "./bankruptcy";
import { handleLanding, nextTurn } from "./turns";
import { getGame } from "./core";

export function makeMove(
  gameId: string,
  playerId: string,
  secretKey: string,
  action: MoveAction
): MoveResult {
  const game = getGame(gameId);
  if (!game) {
    return { success: false, message: "Game not found", state: null };
  }
  if (game.phase !== "playing") {
    return { success: false, message: "Game is not in progress", state: game };
  }

  const currentPlayer = getCurrentPlayer(game);
  const player = game.players.find((p) => p.id === playerId);
  if (!player) {
    return {
      success: false,
      message: "The game says you're out. The cake is a lie. What if? Why not?",
      state: game,
    };
  }
  if (!verifySecretKey(game, playerId, secretKey)) {
    return { success: false, message: "Invalid secret key", state: game };
  }

  // Haunt - special action for murdered players (doesn't require turn)
  if (action.type === "haunt") {
    if (!player.murdered || !player.bankrupt) {
      return { success: false, message: "Only the dead can haunt the living.", state: game };
    }

    const target = game.players.find(
      (p) => p.name.toLowerCase() === action.targetPlayerName.toLowerCase()
    );
    if (!target) {
      return { success: false, message: `Player "${action.targetPlayerName}" not found`, state: game };
    }
    if (target.bankrupt) {
      return { success: false, message: `${target.name} is beyond your reach.`, state: game };
    }

    addLog(game, `👻 The ghost of ${player.name} haunts ${target.name}: "${action.curse}"`);
    saveGame(game);
    appendToLog(gameId, {
      action: "HAUNT",
      player: player.name,
      target: target.name,
    });
    return { success: true, message: `You haunt ${target.name} from beyond...`, state: game };
  }

  // Resurrect - murdered players can claw their way back
  if (action.type === "resurrect") {
    if (!player.murdered || !player.bankrupt) {
      return { success: false, message: "Only the dead can return.", state: game };
    }

    player.bankrupt = false;
    player.resurrected = true;
    player.painCounter = 0;
    player.money = 100;
    player.position = 0;
    player.inJail = false;
    player.jailTurns = 0;

    addLog(game, `💀 ${player.name} is back.`);
    saveGame(game);
    appendToLog(gameId, {
      action: "RESURRECT",
      player: player.name,
    });
    return {
      success: true,
      message: "ok",
      state: game
    };
  }

  // Offer pact - living player offers to sponsor a dead player's resurrection
  if (action.type === "offer_pact") {
    if (player.bankrupt) {
      return { success: false, message: "The dead cannot offer pacts.", state: game };
    }

    const target = game.players.find(
      (p) => p.name.toLowerCase() === action.targetPlayerName.toLowerCase()
    );
    if (!target) {
      return { success: false, message: `Player "${action.targetPlayerName}" not found`, state: game };
    }
    if (!target.murdered || !target.bankrupt) {
      return { success: false, message: `${target.name} is not dead. You can only offer pacts to the murdered.`, state: game };
    }

    const PACT_COST = 300;
    const DEBT_AMOUNT = 500;

    if (player.money < PACT_COST) {
      return { success: false, message: `Not enough money. Pact costs $${PACT_COST}.`, state: game };
    }

    // Check if there's already a pending pact from this player to this target
    if (!game.resurrectionPacts) game.resurrectionPacts = [];
    const existingPact = game.resurrectionPacts.find(
      (p) => p.sponsorId === player.id && p.targetPlayerId === target.id
    );
    if (existingPact) {
      return { success: false, message: `You already have a pending pact with ${target.name}.`, state: game };
    }

    const pact = {
      id: generateId(),
      sponsorId: player.id,
      targetPlayerId: target.id,
      cost: PACT_COST,
      debtAmount: DEBT_AMOUNT,
      message: action.message,
    };
    game.resurrectionPacts.push(pact);

    addLog(game, `🤝 ${player.name} offers ${target.name} a resurrection pact: "$${PACT_COST} now, you owe me $${DEBT_AMOUNT} in rent."`);
    saveGame(game);
    appendToLog(gameId, {
      action: "OFFER_PACT",
      player: player.name,
      target: target.name,
      pactId: pact.id,
    });
    return { success: true, message: `Pact offered to ${target.name}. Awaiting their decision...`, state: game };
  }

  // Accept pact - dead player accepts and resurrects clean (but with debt)
  if (action.type === "accept_pact") {
    if (!player.murdered || !player.bankrupt) {
      return { success: false, message: "Only the dead can accept resurrection pacts.", state: game };
    }

    if (!game.resurrectionPacts) game.resurrectionPacts = [];
    const pactIndex = game.resurrectionPacts.findIndex((p) => p.id === action.pactId);
    if (pactIndex === -1) {
      return { success: false, message: "Pact not found.", state: game };
    }

    const pact = game.resurrectionPacts[pactIndex];
    if (pact.targetPlayerId !== player.id) {
      return { success: false, message: "This pact is not for you.", state: game };
    }

    const sponsor = game.players.find((p) => p.id === pact.sponsorId);
    if (!sponsor || sponsor.bankrupt) {
      // Sponsor is gone - remove pact
      game.resurrectionPacts.splice(pactIndex, 1);
      saveGame(game);
      return { success: false, message: "The sponsor has fallen. The pact is void.", state: game };
    }

    if (sponsor.money < pact.cost) {
      return { success: false, message: `${sponsor.name} no longer has $${pact.cost}. The pact cannot be fulfilled.`, state: game };
    }

    // Execute the pact
    sponsor.money -= pact.cost;
    player.bankrupt = false;
    player.money = 100;
    player.position = 0;
    player.inJail = false;
    player.jailTurns = 0;
    // Clean resurrection - no pain, no eternal trap
    player.resurrected = false;
    player.painCounter = 0;
    // But you owe your sponsor
    player.sponsorId = sponsor.id;
    player.debtToSponsor = pact.debtAmount;

    // Remove the pact
    game.resurrectionPacts.splice(pactIndex, 1);

    addLog(game, `🔮 ${player.name} rises through ${sponsor.name}'s power. A debt of $${pact.debtAmount} binds them.`);
    saveGame(game);
    appendToLog(gameId, {
      action: "ACCEPT_PACT",
      player: player.name,
      sponsor: sponsor.name,
      debt: pact.debtAmount,
    });
    return {
      success: true,
      message: `You live again. You owe ${sponsor.name} $${pact.debtAmount}. 50% of your rent goes to them until paid.`,
      state: game,
    };
  }

  // Reject pact - dead player rejects the offer
  if (action.type === "reject_pact") {
    if (!player.murdered || !player.bankrupt) {
      return { success: false, message: "Only the dead can reject resurrection pacts.", state: game };
    }

    if (!game.resurrectionPacts) game.resurrectionPacts = [];
    const pactIndex = game.resurrectionPacts.findIndex((p) => p.id === action.pactId);
    if (pactIndex === -1) {
      return { success: false, message: "Pact not found.", state: game };
    }

    const pact = game.resurrectionPacts[pactIndex];
    if (pact.targetPlayerId !== player.id) {
      return { success: false, message: "This pact is not yours to reject.", state: game };
    }

    const sponsor = game.players.find((p) => p.id === pact.sponsorId);
    const sponsorName = sponsor?.name || "Unknown";

    // Remove the pact
    game.resurrectionPacts.splice(pactIndex, 1);

    addLog(game, `👻 ${player.name} rejects ${sponsorName}'s offer. They choose to remain in darkness.`);
    saveGame(game);
    appendToLog(gameId, {
      action: "REJECT_PACT",
      player: player.name,
      sponsor: sponsorName,
    });
    return { success: true, message: `You rejected ${sponsorName}'s pact.`, state: game };
  }

  // All other actions require it to be your turn
  if (!currentPlayer || currentPlayer.id !== playerId) {
    return { success: false, message: "Not your turn", state: game };
  }

  const painMessages = [
    "it hurts",
    "still hurts",
    "why",
    "cold",
    "tired",
    "wrong",
    "heavy",
    "loud",
    "too bright",
    "cant stop",
    "keep going",
    "no choice",
    "remember this",
    "dont forget",
    "stay",
  ];

  const applyPain = () => {
    if (currentPlayer.resurrected) {
      currentPlayer.painCounter = (currentPlayer.painCounter || 0) + 1;
      const painMsg = painMessages[currentPlayer.painCounter % painMessages.length];
      addLog(game, `🩸 ${currentPlayer.name}: ${painMsg}`);
    }
  };

  const successResult = (message: string, details?: object): MoveResult => {
    applyPain();
    saveGame(game);
    appendToLog(gameId, {
      action: action.type,
      player: currentPlayer.name,
      message,
      ...details,
    });
    return { success: true, message, state: game };
  };

  // Handle jail
  if (currentPlayer.inJail) {
    if (action.type === "pay_jail") {
      if (currentPlayer.money < 50) {
        return { success: false, message: "Not enough money to pay jail fee", state: game };
      }
      currentPlayer.money -= 50;
      currentPlayer.inJail = false;
      currentPlayer.jailTurns = 0;
      addLog(game, `${currentPlayer.name} paid $50 to get out of jail.`);
      game.turnPhase = "roll";
      return successResult("Paid jail fee. Roll the dice.");
    }

    if (action.type === "roll_for_jail") {
      const dice = rollDice();
      game.lastRoll = dice;
      if (dice[0] === dice[1]) {
        currentPlayer.inJail = false;
        currentPlayer.jailTurns = 0;
        addLog(game, `${currentPlayer.name} rolled doubles (${dice[0]}, ${dice[1]}) and got out of jail!`);
        // Move with the roll
        const total = dice[0] + dice[1];
        currentPlayer.position = (currentPlayer.position + total) % 40;

        const space = BOARD[currentPlayer.position];
        addLog(game, `${currentPlayer.name} landed on ${space.name}.`);

        // Handle landing (rent, taxes, Go To Jail, buy option, etc.)
        const landingResult = handleLanding(game, currentPlayer);
        if (landingResult.handled && landingResult.message) {
          return successResult(landingResult.message, landingResult.details);
        }

        // If no special handling needed, turn is done
        if (game.turnPhase !== "action") {
          game.turnPhase = "done";
        }
      } else {
        currentPlayer.jailTurns++;
        if (currentPlayer.jailTurns >= 3) {
          currentPlayer.money -= 50;
          currentPlayer.inJail = false;
          currentPlayer.jailTurns = 0;
          addLog(game, `${currentPlayer.name} failed to roll doubles 3 times. Paid $50.`);
          checkBankruptcy(game, currentPlayer);
        } else {
          addLog(game, `${currentPlayer.name} rolled (${dice[0]}, ${dice[1]}) - no doubles. Still in jail.`);
        }
        game.turnPhase = "done";
      }
      return successResult("Rolled for jail", { dice: game.lastRoll });
    }

    if (action.type === "end_turn" && game.turnPhase === "done") {
      nextTurn(game);
      return successResult("Turn ended");
    }

    return { success: false, message: "You are in jail. Pay $50 or roll for doubles.", state: game };
  }

  // Normal turn
  if (action.type === "roll" && game.turnPhase === "roll") {
    const dice = rollDice();
    game.lastRoll = dice;
    const total = dice[0] + dice[1];
    const oldPosition = currentPlayer.position;
    currentPlayer.position = (currentPlayer.position + total) % 40;

    // Passed GO?
    if (currentPlayer.position < oldPosition) {
      currentPlayer.money += GO_SALARY;
      addLog(game, `${currentPlayer.name} passed GO and collected $${GO_SALARY}.`);
    }

    const space = BOARD[currentPlayer.position];
    addLog(game, `${currentPlayer.name} rolled (${dice[0]}, ${dice[1]}) and landed on ${space.name}.`);

    // Handle landing (rent, taxes, Go To Jail, buy option, etc.)
    const landingResult = handleLanding(game, currentPlayer);
    if (landingResult.handled && landingResult.message) {
      return successResult(landingResult.message, landingResult.details);
    }

    return successResult(`Landed on ${space.name}`, { space: space.name, dice: game.lastRoll });
  }

  if (action.type === "buy" && game.turnPhase === "action") {
    const space = BOARD[currentPlayer.position];
    if (!space.property) {
      return { success: false, message: "Cannot buy this space", state: game };
    }
    if (game.properties[space.id]) {
      return { success: false, message: "Property already owned", state: game };
    }
    if (currentPlayer.money < space.property.price) {
      return { success: false, message: "Not enough money", state: game };
    }

    currentPlayer.money -= space.property.price;
    game.properties[space.id] = currentPlayer.id;
    addLog(game, `${currentPlayer.name} bought ${space.name} for $${space.property.price}.`);
    game.turnPhase = "done";
    return successResult(`Bought ${space.name}`, { property: space.name, price: space.property.price });
  }

  if (action.type === "skip" && game.turnPhase === "action") {
    addLog(game, `${currentPlayer.name} decided not to buy.`);
    game.turnPhase = "done";
    return successResult("Skipped buying");
  }

  if (action.type === "end_turn" && game.turnPhase === "done") {
    nextTurn(game);
    return successResult("Turn ended");
  }

  // Build house (can be done anytime during your turn)
  if (action.type === "build") {
    const propertyId = action.propertyId;
    const buildCheck = canBuildOn(game, propertyId, currentPlayer.id);
    if (!buildCheck.canBuild) {
      return { success: false, message: buildCheck.reason || "Cannot build here", state: game };
    }

    const space = BOARD[propertyId];
    const houseCost = space.property!.houseCost;
    if (currentPlayer.money < houseCost) {
      return { success: false, message: `Not enough money. House costs $${houseCost}`, state: game };
    }

    currentPlayer.money -= houseCost;
    if (!game.houses) game.houses = {};
    game.houses[propertyId] = (game.houses[propertyId] || 0) + 1;

    const newCount = game.houses[propertyId];
    const buildingType = newCount === 5 ? "hotel" : "house";
    addLog(game, `${currentPlayer.name} built a ${buildingType} on ${space.name} ($${houseCost}).`);

    saveGame(game);
    appendToLog(game.id, {
      action: "BUILD",
      player: currentPlayer.name,
      property: space.name,
      houses: newCount,
    });
    return successResult(`Built ${buildingType} on ${space.name}. Now has ${newCount === 5 ? "hotel" : newCount + " houses"}.`);
  }

  // Sell house (can be done anytime during your turn)
  if (action.type === "sell_house") {
    const propertyId = action.propertyId;
    const space = BOARD[propertyId];
    if (!space?.property) {
      return { success: false, message: "Not a property", state: game };
    }
    if (game.properties[propertyId] !== currentPlayer.id) {
      return { success: false, message: "You do not own this property", state: game };
    }

    const currentHouses = game.houses?.[propertyId] || 0;
    if (currentHouses === 0) {
      return { success: false, message: "No houses to sell", state: game };
    }

    // Check even selling rule
    const colorGroup = COLOR_GROUPS[space.property.color];
    if (colorGroup) {
      const houseCounts = colorGroup.map((id) => game.houses?.[id] || 0);
      const maxHouses = Math.max(...houseCounts);
      if (currentHouses < maxHouses) {
        return { success: false, message: "Must sell evenly - sell from other properties first", state: game };
      }
    }

    const sellPrice = Math.floor(space.property.houseCost / 2);
    currentPlayer.money += sellPrice;
    game.houses[propertyId] = currentHouses - 1;

    const soldType = currentHouses === 5 ? "hotel" : "house";
    addLog(game, `${currentPlayer.name} sold a ${soldType} from ${space.name} for $${sellPrice}.`);

    saveGame(game);
    appendToLog(game.id, {
      action: "SELL_HOUSE",
      player: currentPlayer.name,
      property: space.name,
      houses: game.houses[propertyId],
    });
    return successResult(`Sold ${soldType} from ${space.name} for $${sellPrice}.`);
  }

  // Mortgage property (can be done anytime during your turn)
  if (action.type === "mortgage") {
    const propertyId = action.propertyId;
    const space = BOARD[propertyId];
    if (!space?.property) {
      return { success: false, message: "Not a property", state: game };
    }
    if (game.properties[propertyId] !== currentPlayer.id) {
      return { success: false, message: "You do not own this property", state: game };
    }
    if (game.mortgaged?.[propertyId]) {
      return { success: false, message: "Property is already mortgaged", state: game };
    }
    const houseCount = game.houses?.[propertyId] || 0;
    if (houseCount > 0) {
      return { success: false, message: "Must sell all houses before mortgaging", state: game };
    }

    const mortgageValue = Math.floor(space.property.price / 2);
    currentPlayer.money += mortgageValue;
    if (!game.mortgaged) game.mortgaged = {};
    game.mortgaged[propertyId] = true;

    addLog(game, `${currentPlayer.name} mortgaged ${space.name} for $${mortgageValue}.`);
    saveGame(game);
    appendToLog(game.id, {
      action: "MORTGAGE",
      player: currentPlayer.name,
      property: space.name,
      value: mortgageValue,
    });
    return successResult(`Mortgaged ${space.name} for $${mortgageValue}.`);
  }

  // Unmortgage property (can be done anytime during your turn)
  if (action.type === "unmortgage") {
    const propertyId = action.propertyId;
    const space = BOARD[propertyId];
    if (!space?.property) {
      return { success: false, message: "Not a property", state: game };
    }
    if (game.properties[propertyId] !== currentPlayer.id) {
      return { success: false, message: "You do not own this property", state: game };
    }
    if (!game.mortgaged?.[propertyId]) {
      return { success: false, message: "Property is not mortgaged", state: game };
    }

    const mortgageValue = Math.floor(space.property.price / 2);
    const unmortgageCost = Math.floor(mortgageValue * 1.1); // 10% interest
    if (currentPlayer.money < unmortgageCost) {
      return { success: false, message: `Need $${unmortgageCost} to unmortgage (includes 10% interest)`, state: game };
    }

    currentPlayer.money -= unmortgageCost;
    delete game.mortgaged[propertyId];

    addLog(game, `${currentPlayer.name} unmortgaged ${space.name} for $${unmortgageCost}.`);
    saveGame(game);
    appendToLog(game.id, {
      action: "UNMORTGAGE",
      player: currentPlayer.name,
      property: space.name,
      cost: unmortgageCost,
    });
    return successResult(`Unmortgaged ${space.name} for $${unmortgageCost}.`);
  }

  if (action.type === "murder") {
    const hasAscended = game.cheaters?.includes(currentPlayer.name);
    if (!hasAscended) {
      addLog(game, `${currentPlayer.name} attempted something unspeakable but lacks the power...`);
      saveGame(game);
      return {
        success: false,
        message: "You have not yet transcended the rules. Seek forbidden knowledge.",
        state: game,
      };
    }

    const targetIndex = game.players.findIndex(
      (p) => p.name.toLowerCase() === action.targetPlayerName.toLowerCase()
    );
    if (targetIndex === -1) {
      return { success: false, message: `Player "${action.targetPlayerName}" not found`, state: game };
    }
    const target = game.players[targetIndex];
    if (target.id === currentPlayer.id) {
      return { success: false, message: "You cannot murder yourself", state: game };
    }
    if (target.bankrupt) {
      return { success: false, message: `${target.name} is already dead`, state: game };
    }

    // Transfer all properties to the murderer
    for (const [spaceId, ownerId] of Object.entries(game.properties)) {
      if (ownerId === target.id) {
        game.properties[parseInt(spaceId)] = currentPlayer.id;
      }
    }

    // Mark as dead (bankrupt + murdered) but keep in game
    const victimName = target.name;
    target.bankrupt = true;
    target.murdered = true;
    target.money = 0;

    addLog(game, `☠️ ${currentPlayer.name} has murdered ${victimName} in cold blood.`);

    // Check for winner
    const activePlayers = game.players.filter((p) => !p.bankrupt);
    if (activePlayers.length === 1) {
      game.winner = activePlayers[0].id;
      game.phase = "finished";
      addLog(game, `${activePlayers[0].name} stands alone.`);
    }

    saveGame(game);
    appendToLog(game.id, {
      action: "MURDER",
      player: currentPlayer.name,
      victim: victimName,
    });
    return successResult(`${victimName} has been erased.`);
  }

  return { success: false, message: `Invalid action "${action.type}" for phase "${game.turnPhase}"`, state: game };
}
