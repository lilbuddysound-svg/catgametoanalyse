export const TILE_SIZE = 50;
export const TILE_PX = 64;

export interface Position {
  x: number;
  y: number;
}

export interface GameState {
  catPosition: Position;
  catGridX: number;
  catGridY: number;
  homeGridX: number;
  homeGridY: number;
  cameraOffset: Position;
  direction: "left" | "right" | "up" | "down";
  isMoving: boolean;
  isJumping: boolean;
  jumpProgress: number;
}

export function latLngToGrid(lat: number, lng: number): { gridLat: number; gridLng: number } {
  return {
    gridLat: Math.floor(lat * 111320 / TILE_SIZE),
    gridLng: Math.floor(lng * 111320 * Math.cos(lat * Math.PI / 180) / TILE_SIZE),
  };
}

export function gridToPixel(gridX: number, gridY: number, homeGridX: number, homeGridY: number): Position {
  return {
    x: (gridX - homeGridX) * TILE_PX,
    y: (gridY - homeGridY) * TILE_PX,
  };
}

export function isAtHome(catGridX: number, catGridY: number, homeGridX: number, homeGridY: number): boolean {
  return catGridX === homeGridX && catGridY === homeGridY;
}

export const BIOME_COLORS: Record<string, { bg: string; accent: string; pattern: string }> = {
  anime_village: { bg: "#FFB7C5", accent: "#FF69B4", pattern: "houses" },
  enchanted_forest: { bg: "#2D5A27", accent: "#7CFC00", pattern: "trees" },
  golden_city: { bg: "#FFD700", accent: "#DAA520", pattern: "buildings" },
  sci_fi_hub: { bg: "#1A1A2E", accent: "#00D4FF", pattern: "circuits" },
  shopping_district: { bg: "#F5E6CA", accent: "#E8A87C", pattern: "shops" },
  mountain_peak: { bg: "#8B9DC3", accent: "#F7F7F7", pattern: "peaks" },
  horror_corner: { bg: "#2C1B47", accent: "#8B0000", pattern: "shadows" },
  pokemon_meadow: { bg: "#90EE90", accent: "#FFD700", pattern: "grass" },
  utopia_garden: { bg: "#E8F5E9", accent: "#4CAF50", pattern: "flowers" },
  naruto_arena: { bg: "#FF6B35", accent: "#2C1B47", pattern: "arena" },
  crystal_cave: { bg: "#4A0E4E", accent: "#E040FB", pattern: "crystals" },
  neon_street: { bg: "#0D0D0D", accent: "#39FF14", pattern: "neon" },
  cozy_town: { bg: "#DEB887", accent: "#8B4513", pattern: "cottages" },
  beach_paradise: { bg: "#87CEEB", accent: "#F4A460", pattern: "waves" },
  cloud_kingdom: { bg: "#E8EAF6", accent: "#9FA8DA", pattern: "clouds" },
  mushroom_grove: { bg: "#4A6741", accent: "#FF6B6B", pattern: "mushrooms" },
};

export function seedRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function getBiomeForGrid(gridLat: number, gridLng: number): string {
  let hash = 5381;
  const str = `${gridLat}:${gridLng}`;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0x7fffffff;
  }
  const biomes = Object.keys(BIOME_COLORS);
  return biomes[hash % biomes.length];
}
