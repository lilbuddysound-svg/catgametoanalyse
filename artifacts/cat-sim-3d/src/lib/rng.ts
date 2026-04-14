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
    range(min: number, max: number): number { return min + this.next() * (max - min); },
    int(min: number, max: number): number   { return Math.floor(this.range(min, max + 1)); },
    pick<T>(arr: T[]): T                    { return arr[Math.floor(this.next() * arr.length)]; },
  };
}

export function tileRng(tileX: number, tileZ: number) {
  const seed = Math.abs((tileX * 73856093) ^ (tileZ * 19349663)) % 0x7fffffff;
  return makeRng(seed === 0 ? 999 : seed);
}

export function tileTypeFromCoords(tileX: number, tileZ: number): TileEnvType {
  const rng   = tileRng(tileX, tileZ);
  const types = Object.keys(TILE_ENV_TYPES) as TileEnvType[];
  if (tileX === 0 && tileZ === 0) return "PLAINS";
  return rng.pick(types);
}

export type TileEnvType =
  | "PLAINS" | "FOREST" | "RUINS" | "CASTLE" | "PYRAMID"
  | "FACTORY" | "SPACE_STATION" | "DRAGON_LAIR" | "CHERRY_ORCHARD"
  | "VIKING_VILLAGE" | "MUSHROOM_LAND" | "MARKET_BAZAAR" | "PALACE"
  | "ICE_KINGDOM" | "JUNGLE_TEMPLE" | "CYBERPUNK_BLOCK" | "TOWERS"
  | "RIVER" | "SEA" | "URBAN" | "PARK";

export const TILE_ENV_TYPES: Record<TileEnvType, { label: string; groundColor: string; fogColor: string }> = {
  PLAINS:          { label: "Open Plains",       groundColor: "#7ec850", fogColor: "#c8e8a0" },
  FOREST:          { label: "Ancient Forest",     groundColor: "#152a10", fogColor: "#041004" },
  RUINS:           { label: "Forgotten Ruins",    groundColor: "#8b7355", fogColor: "#4a3822" },
  CASTLE:          { label: "Stone Castle",       groundColor: "#505060", fogColor: "#303840" },
  PYRAMID:         { label: "Desert Empire",      groundColor: "#c8a84b", fogColor: "#e0c060" },
  FACTORY:         { label: "Old Factory",        groundColor: "#404040", fogColor: "#2c2c28" },
  SPACE_STATION:   { label: "Alien Moon",         groundColor: "#1a1a28", fogColor: "#000010" },
  DRAGON_LAIR:     { label: "Dragon Lair",        groundColor: "#2a0808", fogColor: "#2a0800" },
  CHERRY_ORCHARD:  { label: "Cherry Orchard",     groundColor: "#8fbc8f", fogColor: "#ffc0e0" },
  VIKING_VILLAGE:  { label: "Viking Village",     groundColor: "#5c7a4a", fogColor: "#505862" },
  MUSHROOM_LAND:   { label: "Mushroom Kingdom",   groundColor: "#2a1040", fogColor: "#100620" },
  MARKET_BAZAAR:   { label: "Ancient Bazaar",     groundColor: "#c4956a", fogColor: "#d8a850" },
  PALACE:          { label: "Grand Palace",       groundColor: "#d4af37", fogColor: "#5070b0" },
  ICE_KINGDOM:     { label: "Frozen Kingdom",     groundColor: "#a8d8ea", fogColor: "#c0e0f8" },
  JUNGLE_TEMPLE:   { label: "Jungle Temple",      groundColor: "#1a4a1a", fogColor: "#082008" },
  CYBERPUNK_BLOCK: { label: "Cyberpunk City",     groundColor: "#090912", fogColor: "#080818" },
  TOWERS:          { label: "Tower Gauntlet",     groundColor: "#3a3a4a", fogColor: "#252550" },
  RIVER:           { label: "River",              groundColor: "#4a6a8a", fogColor: "#80a8c8" },
  SEA:             { label: "Sea",                groundColor: "#1a3a6a", fogColor: "#2050a8" },
  URBAN:           { label: "City Block",         groundColor: "#707070", fogColor: "#505060" },
  PARK:            { label: "City Park",          groundColor: "#6ab04c", fogColor: "#a8d880" },
};

export interface AtmosphereSettings {
  sky: string; fogColor: string; fogNear: number; fogFar: number;
  ambientColor: string; ambientIntensity: number;
  sunColor: string; sunIntensity: number; hemiGround: string;
}

export const BIOME_ATMOSPHERE: Record<TileEnvType, AtmosphereSettings> = {
  PLAINS:          { sky: "#87ceeb", fogColor: "#c8e8a0", fogNear: 200, fogFar: 700, ambientColor: "#e8f8d0", ambientIntensity: 0.65, sunColor: "#ffffc0", sunIntensity: 1.5,  hemiGround: "#5a9a20" },
  FOREST:          { sky: "#020c02", fogColor: "#041004", fogNear: 50,  fogFar: 200, ambientColor: "#183a18", ambientIntensity: 0.3,  sunColor: "#80ff80", sunIntensity: 0.5,  hemiGround: "#020802" },
  RUINS:           { sky: "#2a1e12", fogColor: "#4a3822", fogNear: 100, fogFar: 380, ambientColor: "#c0a878", ambientIntensity: 0.45, sunColor: "#d0a060", sunIntensity: 1.1,  hemiGround: "#3a2810" },
  CASTLE:          { sky: "#1a1e24", fogColor: "#303840", fogNear: 80,  fogFar: 320, ambientColor: "#8090a0", ambientIntensity: 0.4,  sunColor: "#c0c8d8", sunIntensity: 0.9,  hemiGround: "#202830" },
  PYRAMID:         { sky: "#d4a840", fogColor: "#e8c860", fogNear: 200, fogFar: 700, ambientColor: "#ffd060", ambientIntensity: 0.8,  sunColor: "#ffffff", sunIntensity: 2.3,  hemiGround: "#c89020" },
  FACTORY:         { sky: "#1a1a18", fogColor: "#2c2c28", fogNear: 60,  fogFar: 250, ambientColor: "#806040", ambientIntensity: 0.35, sunColor: "#ffaa40", sunIntensity: 0.7,  hemiGround: "#141410" },
  SPACE_STATION:   { sky: "#000006", fogColor: "#000010", fogNear: 300, fogFar: 900, ambientColor: "#2040ff", ambientIntensity: 0.15, sunColor: "#ffffff", sunIntensity: 3.0,  hemiGround: "#000000" },
  DRAGON_LAIR:     { sky: "#080000", fogColor: "#2a0800", fogNear: 40,  fogFar: 180, ambientColor: "#ff4400", ambientIntensity: 0.3,  sunColor: "#ff6600", sunIntensity: 0.6,  hemiGround: "#1a0000" },
  CHERRY_ORCHARD:  { sky: "#ffd0e8", fogColor: "#ffb8d8", fogNear: 150, fogFar: 550, ambientColor: "#ffccdd", ambientIntensity: 0.7,  sunColor: "#ffffff", sunIntensity: 1.7,  hemiGround: "#e890b0" },
  VIKING_VILLAGE:  { sky: "#485060", fogColor: "#505862", fogNear: 100, fogFar: 400, ambientColor: "#90a880", ambientIntensity: 0.5,  sunColor: "#d0c890", sunIntensity: 1.1,  hemiGround: "#304020" },
  MUSHROOM_LAND:   { sky: "#040010", fogColor: "#100620", fogNear: 40,  fogFar: 180, ambientColor: "#6030c0", ambientIntensity: 0.35, sunColor: "#ff80ff", sunIntensity: 0.5,  hemiGround: "#080118" },
  MARKET_BAZAAR:   { sky: "#c09040", fogColor: "#d8a850", fogNear: 120, fogFar: 480, ambientColor: "#ffd890", ambientIntensity: 0.65, sunColor: "#ffe060", sunIntensity: 1.8,  hemiGround: "#a07020" },
  PALACE:          { sky: "#4060a0", fogColor: "#5070b8", fogNear: 150, fogFar: 600, ambientColor: "#e8d890", ambientIntensity: 0.7,  sunColor: "#ffffff", sunIntensity: 2.1,  hemiGround: "#806820" },
  ICE_KINGDOM:     { sky: "#a0c8e8", fogColor: "#c0e0f8", fogNear: 130, fogFar: 550, ambientColor: "#b0e0ff", ambientIntensity: 0.9,  sunColor: "#ffffff", sunIntensity: 2.2,  hemiGround: "#80c0f0" },
  JUNGLE_TEMPLE:   { sky: "#040e04", fogColor: "#082008", fogNear: 45,  fogFar: 190, ambientColor: "#20a820", ambientIntensity: 0.35, sunColor: "#80ff40", sunIntensity: 0.7,  hemiGround: "#041404" },
  CYBERPUNK_BLOCK: { sky: "#010108", fogColor: "#080818", fogNear: 30,  fogFar: 180, ambientColor: "#1020c0", ambientIntensity: 0.25, sunColor: "#ff00aa", sunIntensity: 0.4,  hemiGround: "#010110" },
  TOWERS:          { sky: "#1a1a2e", fogColor: "#252550", fogNear: 100, fogFar: 420, ambientColor: "#6040ff", ambientIntensity: 0.4,  sunColor: "#a080ff", sunIntensity: 1.0,  hemiGround: "#0a0820" },
  RIVER:           { sky: "#6090c8", fogColor: "#80a8d8", fogNear: 180, fogFar: 650, ambientColor: "#90c8e8", ambientIntensity: 0.7,  sunColor: "#ffffff", sunIntensity: 1.6,  hemiGround: "#306888" },
  SEA:             { sky: "#2050a0", fogColor: "#2050a8", fogNear: 80,  fogFar: 600, ambientColor: "#6090d8", ambientIntensity: 0.55, sunColor: "#ffffff", sunIntensity: 1.8,  hemiGround: "#104080" },
  URBAN:           { sky: "#808898", fogColor: "#505060", fogNear: 60,  fogFar: 280, ambientColor: "#c0c8d8", ambientIntensity: 0.55, sunColor: "#e8e8f0", sunIntensity: 1.2,  hemiGround: "#303840" },
  PARK:            { sky: "#78c8e8", fogColor: "#a8e090", fogNear: 200, fogFar: 700, ambientColor: "#c8f0c8", ambientIntensity: 0.7,  sunColor: "#ffffc0", sunIntensity: 1.6,  hemiGround: "#50a040" },
};

export type WeatherType = "clear" | "fog" | "rain" | "snow" | "storm";

export interface TileVariant {
  objectScale: number;
  gravityMultiplier: number;
  fogMultiplier: number;
  weather: WeatherType;
  dayTimeOffset: number;
}

export function getTileVariant(tileX: number, tileZ: number): TileVariant {
  const rng = tileRng(tileX, tileZ);
  rng.next(); rng.next(); rng.next();

  const objectScale = rng.range(0.5, 1.95);

  const gv = rng.next();
  let gravityMultiplier: number;
  if (gv < 0.06)      gravityMultiplier = rng.range(0.08, 0.22);
  else if (gv < 0.12) gravityMultiplier = rng.range(1.6, 2.4);
  else if (gv < 0.28) gravityMultiplier = rng.range(0.35, 0.65);
  else if (gv < 0.44) gravityMultiplier = rng.range(1.1, 1.55);
  else                gravityMultiplier = rng.range(0.88, 1.12);

  const fogMultiplier = rng.range(0.45, 1.8);

  const wv = rng.next();
  let weather: WeatherType;
  if (wv < 0.42)       weather = "clear";
  else if (wv < 0.58)  weather = "fog";
  else if (wv < 0.73)  weather = "rain";
  else if (wv < 0.86)  weather = "snow";
  else                 weather = "storm";

  const dayTimeOffset = rng.range(0, 24);

  return { objectScale, gravityMultiplier, fogMultiplier, weather, dayTimeOffset };
}
