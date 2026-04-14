import type { TileEnvType } from "./rng";

const TILES_KEY    = "catSim3d_tiles";
const POS_KEY      = "catSim3d_pos";
const CAT_KEY      = "catSim3d_cat";
const GPS_KEY      = "catSim3d_gps";
const CURRENCY_KEY = "catSim3d_currency";
const GEAR_KEY     = "catSim3d_gear";
const EQUIPPED_KEY = "catSim3d_equipped";
const CUSTOM_KEY   = "catSim3d_custom";

export interface GpsOrigin { lat: number; lon: number; label?: string; }
export interface SavedTile { type: TileEnvType; visitedAt: number; }
export interface SavedPosition { x: number; y: number; z: number; rot: number; }
export interface CatProfile { name: string; }

export interface Currency {
  feathers: number; goldfish: number; cotton: number;
}

export interface GearSet {
  helmet: boolean; glasses: boolean; necklace: boolean;
  wristband: boolean; tunic: boolean; armor: boolean; tailband: boolean;
}

export type CatClass = "predator" | "alchemist" | "pharacat";

export interface CatCustomization {
  furColor: string;
  attackType: "paw" | "fire" | "water" | "earth" | "wind" | "heal";
  catClass: CatClass;
}

function ls<T>(key: string, fallback: T): T {
  try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; }
  catch { return fallback; }
}
function ss(key: string, val: unknown) { localStorage.setItem(key, JSON.stringify(val)); }

export const loadGpsOrigin    = (): GpsOrigin | null => ls(GPS_KEY, null);
export const saveGpsOrigin    = (g: GpsOrigin)       => ss(GPS_KEY, g);
export const loadTiles        = (): Record<string, SavedTile> => ls(TILES_KEY, {});
export const loadPosition     = (): SavedPosition | null => ls(POS_KEY, null);
export const savePosition     = (p: SavedPosition) => ss(POS_KEY, p);
export const loadCat          = (): CatProfile | null => ls(CAT_KEY, null);
export const saveCat          = (c: CatProfile)    => ss(CAT_KEY, c);
export const loadCurrency     = (): Currency => ls(CURRENCY_KEY, { feathers: 0, goldfish: 0, cotton: 0 });
export const saveCurrency     = (c: Currency) => ss(CURRENCY_KEY, c);
export const loadGear         = (): GearSet  => ls(GEAR_KEY,     { helmet: false, glasses: false, necklace: false, wristband: false, tunic: false, armor: false, tailband: false });
export const saveGear         = (g: GearSet) => ss(GEAR_KEY, g);
export const loadEquipped     = (): GearSet  => ls(EQUIPPED_KEY, { helmet: false, glasses: false, necklace: false, wristband: false, tunic: false, armor: false, tailband: false });
export const saveEquipped     = (g: GearSet) => ss(EQUIPPED_KEY, g);
export const loadCustomization = (): CatCustomization | null => ls(CUSTOM_KEY, null);
export const saveCustomization = (c: CatCustomization) => ss(CUSTOM_KEY, c);

export function saveTile(tileX: number, tileZ: number, type: TileEnvType) {
  const map = loadTiles();
  map[`${tileX}:${tileZ}`] = { type, visitedAt: Date.now() };
  ss(TILES_KEY, map);
}

export function saveTiles(entries: Array<{ tileX: number; tileZ: number; type: TileEnvType }>) {
  const map = loadTiles();
  for (const { tileX, tileZ, type } of entries)
    map[`${tileX}:${tileZ}`] = { type, visitedAt: Date.now() };
  ss(TILES_KEY, map);
}

export function clearAll() {
  [TILES_KEY, POS_KEY, CAT_KEY, GPS_KEY, CURRENCY_KEY, GEAR_KEY, CUSTOM_KEY,
   "catSim3d_osmMap", "catSim3d_osmOrigin"].forEach(k => localStorage.removeItem(k));
}
