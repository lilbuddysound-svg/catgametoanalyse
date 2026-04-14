import type { TileEnvType } from "./rng";

const TILES_KEY = "catSim3d_tiles";
const POS_KEY = "catSim3d_pos";
const CAT_KEY = "catSim3d_cat";

export interface SavedTile {
  type: TileEnvType;
  visitedAt: number;
}

export interface SavedPosition {
  x: number;
  y: number;
  z: number;
  rot: number;
}

export interface CatProfile {
  name: string;
}

export function loadTiles(): Record<string, SavedTile> {
  try {
    const raw = localStorage.getItem(TILES_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveTile(tileX: number, tileZ: number, type: TileEnvType) {
  const map = loadTiles();
  map[`${tileX}:${tileZ}`] = { type, visitedAt: Date.now() };
  localStorage.setItem(TILES_KEY, JSON.stringify(map));
}

export function loadPosition(): SavedPosition | null {
  try {
    const raw = localStorage.getItem(POS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePosition(pos: SavedPosition) {
  localStorage.setItem(POS_KEY, JSON.stringify(pos));
}

export function loadCat(): CatProfile | null {
  try {
    const raw = localStorage.getItem(CAT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveCat(cat: CatProfile) {
  localStorage.setItem(CAT_KEY, JSON.stringify(cat));
}

export function clearAll() {
  localStorage.removeItem(TILES_KEY);
  localStorage.removeItem(POS_KEY);
  localStorage.removeItem(CAT_KEY);
}
