export type SpaceType =
  | 'go'
  | 'property'
  | 'tax'
  | 'railroad'
  | 'utility'
  | 'chance'
  | 'chest'
  | 'jail'
  | 'free_parking'
  | 'go_to_jail';

export interface Property {
  name: string;
  price: number;
  rent: number;       // Base rent (no houses)
  rent1: number;      // Rent with 1 house
  rent2: number;      // Rent with 2 houses
  rent3: number;      // Rent with 3 houses
  rent4: number;      // Rent with 4 houses
  rentHotel: number;  // Rent with hotel
  houseCost: number;  // Cost per house/hotel
  color: string;
}

export interface Space {
  id: number;
  name: string;
  type: SpaceType;
  property?: Property;
}

// Color groups and their property IDs
export const COLOR_GROUPS: Record<string, number[]> = {
  brown: [1, 3],
  lightblue: [6, 8, 9],
  pink: [11, 13, 14],
  orange: [16, 18, 19],
  red: [21, 23, 24],
  yellow: [26, 27, 29],
  green: [31, 32, 34],
  blue: [37, 39],
};

// Full Monopoly board with house rents
export const BOARD: Space[] = [
  { id: 0, name: 'GO', type: 'go' },
  { id: 1, name: 'Mediterranean Avenue', type: 'property', property: { name: 'Mediterranean Avenue', price: 60, rent: 2, rent1: 10, rent2: 30, rent3: 90, rent4: 160, rentHotel: 250, houseCost: 50, color: 'brown' } },
  { id: 2, name: 'Community Chest', type: 'chest' },
  { id: 3, name: 'Baltic Avenue', type: 'property', property: { name: 'Baltic Avenue', price: 60, rent: 4, rent1: 20, rent2: 60, rent3: 180, rent4: 320, rentHotel: 450, houseCost: 50, color: 'brown' } },
  { id: 4, name: 'Income Tax', type: 'tax' },
  { id: 5, name: 'Reading Railroad', type: 'railroad', property: { name: 'Reading Railroad', price: 200, rent: 25, rent1: 25, rent2: 25, rent3: 25, rent4: 25, rentHotel: 25, houseCost: 0, color: 'railroad' } },
  { id: 6, name: 'Oriental Avenue', type: 'property', property: { name: 'Oriental Avenue', price: 100, rent: 6, rent1: 30, rent2: 90, rent3: 270, rent4: 400, rentHotel: 550, houseCost: 50, color: 'lightblue' } },
  { id: 7, name: 'Chance', type: 'chance' },
  { id: 8, name: 'Vermont Avenue', type: 'property', property: { name: 'Vermont Avenue', price: 100, rent: 6, rent1: 30, rent2: 90, rent3: 270, rent4: 400, rentHotel: 550, houseCost: 50, color: 'lightblue' } },
  { id: 9, name: 'Connecticut Avenue', type: 'property', property: { name: 'Connecticut Avenue', price: 120, rent: 8, rent1: 40, rent2: 100, rent3: 300, rent4: 450, rentHotel: 600, houseCost: 50, color: 'lightblue' } },
  { id: 10, name: 'Jail / Just Visiting', type: 'jail' },
  { id: 11, name: 'St. Charles Place', type: 'property', property: { name: 'St. Charles Place', price: 140, rent: 10, rent1: 50, rent2: 150, rent3: 450, rent4: 625, rentHotel: 750, houseCost: 100, color: 'pink' } },
  { id: 12, name: 'Electric Company', type: 'utility', property: { name: 'Electric Company', price: 150, rent: 10, rent1: 10, rent2: 10, rent3: 10, rent4: 10, rentHotel: 10, houseCost: 0, color: 'utility' } },
  { id: 13, name: 'States Avenue', type: 'property', property: { name: 'States Avenue', price: 140, rent: 10, rent1: 50, rent2: 150, rent3: 450, rent4: 625, rentHotel: 750, houseCost: 100, color: 'pink' } },
  { id: 14, name: 'Virginia Avenue', type: 'property', property: { name: 'Virginia Avenue', price: 160, rent: 12, rent1: 60, rent2: 180, rent3: 500, rent4: 700, rentHotel: 900, houseCost: 100, color: 'pink' } },
  { id: 15, name: 'Pennsylvania Railroad', type: 'railroad', property: { name: 'Pennsylvania Railroad', price: 200, rent: 25, rent1: 25, rent2: 25, rent3: 25, rent4: 25, rentHotel: 25, houseCost: 0, color: 'railroad' } },
  { id: 16, name: 'St. James Place', type: 'property', property: { name: 'St. James Place', price: 180, rent: 14, rent1: 70, rent2: 200, rent3: 550, rent4: 750, rentHotel: 950, houseCost: 100, color: 'orange' } },
  { id: 17, name: 'Community Chest', type: 'chest' },
  { id: 18, name: 'Tennessee Avenue', type: 'property', property: { name: 'Tennessee Avenue', price: 180, rent: 14, rent1: 70, rent2: 200, rent3: 550, rent4: 750, rentHotel: 950, houseCost: 100, color: 'orange' } },
  { id: 19, name: 'New York Avenue', type: 'property', property: { name: 'New York Avenue', price: 200, rent: 16, rent1: 80, rent2: 220, rent3: 600, rent4: 800, rentHotel: 1000, houseCost: 100, color: 'orange' } },
  { id: 20, name: 'Free Parking', type: 'free_parking' },
  { id: 21, name: 'Kentucky Avenue', type: 'property', property: { name: 'Kentucky Avenue', price: 220, rent: 18, rent1: 90, rent2: 250, rent3: 700, rent4: 875, rentHotel: 1050, houseCost: 150, color: 'red' } },
  { id: 22, name: 'Chance', type: 'chance' },
  { id: 23, name: 'Indiana Avenue', type: 'property', property: { name: 'Indiana Avenue', price: 220, rent: 18, rent1: 90, rent2: 250, rent3: 700, rent4: 875, rentHotel: 1050, houseCost: 150, color: 'red' } },
  { id: 24, name: 'Illinois Avenue', type: 'property', property: { name: 'Illinois Avenue', price: 240, rent: 20, rent1: 100, rent2: 300, rent3: 750, rent4: 925, rentHotel: 1100, houseCost: 150, color: 'red' } },
  { id: 25, name: 'B&O Railroad', type: 'railroad', property: { name: 'B&O Railroad', price: 200, rent: 25, rent1: 25, rent2: 25, rent3: 25, rent4: 25, rentHotel: 25, houseCost: 0, color: 'railroad' } },
  { id: 26, name: 'Atlantic Avenue', type: 'property', property: { name: 'Atlantic Avenue', price: 260, rent: 22, rent1: 110, rent2: 330, rent3: 800, rent4: 975, rentHotel: 1150, houseCost: 150, color: 'yellow' } },
  { id: 27, name: 'Ventnor Avenue', type: 'property', property: { name: 'Ventnor Avenue', price: 260, rent: 22, rent1: 110, rent2: 330, rent3: 800, rent4: 975, rentHotel: 1150, houseCost: 150, color: 'yellow' } },
  { id: 28, name: 'Water Works', type: 'utility', property: { name: 'Water Works', price: 150, rent: 10, rent1: 10, rent2: 10, rent3: 10, rent4: 10, rentHotel: 10, houseCost: 0, color: 'utility' } },
  { id: 29, name: 'Marvin Gardens', type: 'property', property: { name: 'Marvin Gardens', price: 280, rent: 24, rent1: 120, rent2: 360, rent3: 850, rent4: 1025, rentHotel: 1200, houseCost: 150, color: 'yellow' } },
  { id: 30, name: 'Go To Jail', type: 'go_to_jail' },
  { id: 31, name: 'Pacific Avenue', type: 'property', property: { name: 'Pacific Avenue', price: 300, rent: 26, rent1: 130, rent2: 390, rent3: 900, rent4: 1100, rentHotel: 1275, houseCost: 200, color: 'green' } },
  { id: 32, name: 'North Carolina Avenue', type: 'property', property: { name: 'North Carolina Avenue', price: 300, rent: 26, rent1: 130, rent2: 390, rent3: 900, rent4: 1100, rentHotel: 1275, houseCost: 200, color: 'green' } },
  { id: 33, name: 'Community Chest', type: 'chest' },
  { id: 34, name: 'Pennsylvania Avenue', type: 'property', property: { name: 'Pennsylvania Avenue', price: 320, rent: 28, rent1: 150, rent2: 450, rent3: 1000, rent4: 1200, rentHotel: 1400, houseCost: 200, color: 'green' } },
  { id: 35, name: 'Short Line Railroad', type: 'railroad', property: { name: 'Short Line Railroad', price: 200, rent: 25, rent1: 25, rent2: 25, rent3: 25, rent4: 25, rentHotel: 25, houseCost: 0, color: 'railroad' } },
  { id: 36, name: 'Chance', type: 'chance' },
  { id: 37, name: 'Park Place', type: 'property', property: { name: 'Park Place', price: 350, rent: 35, rent1: 175, rent2: 500, rent3: 1100, rent4: 1300, rentHotel: 1500, houseCost: 200, color: 'blue' } },
  { id: 38, name: 'Luxury Tax', type: 'tax' },
  { id: 39, name: 'Boardwalk', type: 'property', property: { name: 'Boardwalk', price: 400, rent: 50, rent1: 200, rent2: 600, rent3: 1400, rent4: 1700, rentHotel: 2000, houseCost: 200, color: 'blue' } },
];

export const GO_SALARY = 200;
export const INCOME_TAX = 200;
export const LUXURY_TAX = 100;
export const STARTING_MONEY = 1500;
export const MAX_HOUSES = 32;  // Total houses in the game
export const MAX_HOTELS = 12;  // Total hotels in the game

// Display constants - shared between server and client
export const COLOR_ORDER = [
  "brown", "lightblue", "pink", "orange", "red", "yellow", "green", "blue",
] as const;

export const COLOR_MAP: Record<string, string> = {
  // Property colors
  brown: "#8B4513",
  lightblue: "#87CEEB",
  pink: "#FF69B4",
  orange: "#FFA500",
  red: "#FF0000",
  yellow: "#FFD700",
  green: "#228B22",
  blue: "#0000FF",
  railroad: "#333333",
  utility: "#808080",
  // Special space colors (dark/muted - 900 level)
  go: "#14532d",
  chance: "#713f12",
  chest: "#0c4a6e",
  tax: "#27272a",
  jail: "#431407",
  free_parking: "#450a0a",
  go_to_jail: "#450a0a",
};

// Player colors - distinct from property colors (brown, lightblue, pink, orange, red, yellow, green, blue)
export const PLAYER_COLORS = ["#a78bfa", "#22d3ee", "#e2e8f0", "#e879f9"] as const;
export const PLAYER_TOKENS = ["●", "■", "▲", "◆"] as const;
