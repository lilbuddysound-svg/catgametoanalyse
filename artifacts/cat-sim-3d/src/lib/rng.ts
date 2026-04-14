export const TILE_SIZE = 150;
export const HALF_TILE = TILE_SIZE / 2;

export function makeRng(seed: number) {
  let s = seed >>> 0;
  if (s === 0) s = 1;
  return {
    next(): number {
      s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) >>> 0;
      s = Math.imul(s ^ (s >>> 12), 0x297a2d39) >>> 0;
      s = (s ^ (s >>> 15)) >>> 0;
      return s / 0xffffffff;
    },
    range(min: number, max: number): number {
      return min + this.next() * (max - min);
    },
    int(min: number, max: number): number {
      return Math.floor(this.range(min, max + 1));
    },
    pick<T>(arr: T[]): T {
      return arr[Math.floor(this.next() * arr.length)];
    },
  };
}

export function tileRng(tileX: number, tileZ: number) {
  const seed = Math.abs((tileX * 73856093) ^ (tileZ * 19349663)) % 0x7fffffff;
  return makeRng(seed === 0 ? 999 : seed);
}

export function tileTypeFromCoords(tileX: number, tileZ: number): TileEnvType {
  const rng = tileRng(tileX, tileZ);
  const types = Object.keys(TILE_ENV_TYPES) as TileEnvType[];
  if (tileX === 0 && tileZ === 0) return "PLAINS";
  return rng.pick(types);
}

export type TileEnvType =
  | "PLAINS"
  | "FOREST"
  | "RUINS"
  | "CASTLE"
  | "PYRAMID"
  | "FACTORY"
  | "SPACE_STATION"
  | "DRAGON_LAIR"
  | "CHERRY_ORCHARD"
  | "VIKING_VILLAGE"
  | "MUSHROOM_LAND"
  | "MARKET_BAZAAR"
  | "PALACE"
  | "ICE_KINGDOM"
  | "JUNGLE_TEMPLE"
  | "CYBERPUNK_BLOCK"
  | "MAZE"
  | "TOWERS";

export const TILE_ENV_TYPES: Record<TileEnvType, { label: string; groundColor: string; fogColor: string }> = {
  PLAINS:         { label: "Open Plains",        groundColor: "#7ec850", fogColor: "#a8d87c" },
  FOREST:         { label: "Ancient Forest",      groundColor: "#2d5a27", fogColor: "#3a7a32" },
  RUINS:          { label: "Forgotten Ruins",     groundColor: "#8b7355", fogColor: "#a08b6a" },
  CASTLE:         { label: "Stone Castle",        groundColor: "#606060", fogColor: "#7a7a7a" },
  PYRAMID:        { label: "Desert Pyramid",      groundColor: "#c8a84b", fogColor: "#dfc066" },
  FACTORY:        { label: "Old Factory",         groundColor: "#555555", fogColor: "#6a6a6a" },
  SPACE_STATION:  { label: "Alien Station",       groundColor: "#1a1a2e", fogColor: "#252540" },
  DRAGON_LAIR:    { label: "Dragon Lair",         groundColor: "#3d1a1a", fogColor: "#5c2828" },
  CHERRY_ORCHARD: { label: "Cherry Orchard",      groundColor: "#8fbc8f", fogColor: "#aad4aa" },
  VIKING_VILLAGE: { label: "Viking Village",      groundColor: "#5c7a4a", fogColor: "#70944e" },
  MUSHROOM_LAND:  { label: "Mushroom Kingdom",    groundColor: "#6b4e8a", fogColor: "#8660aa" },
  MARKET_BAZAAR:  { label: "Ancient Bazaar",      groundColor: "#c4956a", fogColor: "#d8aa80" },
  PALACE:         { label: "Grand Palace",        groundColor: "#d4af37", fogColor: "#e8c84e" },
  ICE_KINGDOM:    { label: "Frozen Kingdom",      groundColor: "#a8d8ea", fogColor: "#c0e8f8" },
  JUNGLE_TEMPLE:  { label: "Jungle Temple",       groundColor: "#2d6b2d", fogColor: "#3a8c3a" },
  CYBERPUNK_BLOCK:{ label: "Cyberpunk Block",     groundColor: "#111122", fogColor: "#1a1a33" },
  MAZE:           { label: "Mysterious Maze",     groundColor: "#6a5a48", fogColor: "#8a7860" },
  TOWERS:         { label: "Tower Gauntlet",      groundColor: "#3a3a4a", fogColor: "#4a4a6a" },
};
