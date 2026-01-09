import { BOARD, COLOR_GROUPS, Space } from "../board";
import type { GameState } from "./types";

export function calculateRent(game: GameState, space: Space, ownerId: string): number {
  if (!space.property) return 0;
  if (game.mortgaged?.[space.id]) return 0;

  const houseCount = game.houses?.[space.id] || 0;
  const prop = space.property;

  // Railroads: $25 per railroad owned
  if (prop.color === "railroad") {
    const railroads = [5, 15, 25, 35];
    const ownedCount = railroads.filter((id) => game.properties[id] === ownerId).length;
    return 25 * ownedCount;
  }

  // Utilities: 4x or 10x dice roll
  if (prop.color === "utility") {
    const utilities = [12, 28];
    const ownedCount = utilities.filter((id) => game.properties[id] === ownerId).length;
    const diceTotal = game.lastRoll ? game.lastRoll[0] + game.lastRoll[1] : 7;
    return ownedCount === 2 ? diceTotal * 10 : diceTotal * 4;
  }

  // Regular properties with houses
  if (houseCount === 5) return prop.rentHotel;
  if (houseCount === 4) return prop.rent4;
  if (houseCount === 3) return prop.rent3;
  if (houseCount === 2) return prop.rent2;
  if (houseCount === 1) return prop.rent1;

  // No houses - check if owner has monopoly (double rent)
  const colorGroup = COLOR_GROUPS[prop.color];
  if (colorGroup) {
    const ownsAll = colorGroup.every((id) => game.properties[id] === ownerId);
    if (ownsAll) return prop.rent * 2;
  }

  return prop.rent;
}

export function ownsMonopoly(game: GameState, playerId: string, color: string): boolean {
  const group = COLOR_GROUPS[color];
  if (!group) return false;
  return group.every((id) => game.properties[id] === playerId);
}

export function canBuildOn(
  game: GameState,
  propertyId: number,
  playerId: string
): { canBuild: boolean; reason?: string } {
  const space = BOARD[propertyId];
  if (!space?.property) return { canBuild: false, reason: "Not a property" };

  const prop = space.property;
  if (prop.color === "railroad" || prop.color === "utility") {
    return { canBuild: false, reason: "Cannot build on railroads or utilities" };
  }

  if (game.properties[propertyId] !== playerId) {
    return { canBuild: false, reason: "You do not own this property" };
  }

  if (!ownsMonopoly(game, playerId, prop.color)) {
    return { canBuild: false, reason: "Must own all properties in color group to build" };
  }

  const currentHouses = game.houses?.[propertyId] || 0;
  if (currentHouses >= 5) {
    return { canBuild: false, reason: "Property already has a hotel" };
  }

  // Check even building rule
  const colorGroup = COLOR_GROUPS[prop.color];
  const houseCounts = colorGroup.map((id) => game.houses?.[id] || 0);
  const minHouses = Math.min(...houseCounts);

  if (currentHouses > minHouses) {
    return { canBuild: false, reason: "Must build evenly - build on other properties first" };
  }

  return { canBuild: true };
}
