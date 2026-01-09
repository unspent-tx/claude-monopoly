// Grid position utilities for the Monopoly board display

export function getSpaceGridPosition(spaceId: number): { col: number; row: number } {
  // Top row: spaces 20-30 (Free Parking to Go To Jail)
  if (spaceId >= 20 && spaceId <= 30) return { col: spaceId - 20, row: 0 };
  // Right column: spaces 31-39 (Pacific Ave to Boardwalk)
  if (spaceId >= 31 && spaceId <= 39) return { col: 10, row: spaceId - 30 };
  // Bottom row: spaces 0-10 (GO to Jail, reversed)
  if (spaceId >= 0 && spaceId <= 10) return { col: 10 - spaceId, row: 10 };
  // Left column: spaces 11-19 (St. Charles to New York Ave)
  if (spaceId >= 11 && spaceId <= 19) return { col: 0, row: 20 - spaceId };
  return { col: 0, row: 0 };
}

export function getPathPositions(from: number, to: number): number[] {
  const path: number[] = [];
  let current = from;
  while (current !== to) {
    current = (current + 1) % 40;
    path.push(current);
  }
  return path;
}

// Grid dimensions
export const GRID_SIZE = 11;
export const CELL_WIDTH_PERCENT = 100 / GRID_SIZE;
export const CELL_HEIGHT_PERCENT = 100 / GRID_SIZE;
