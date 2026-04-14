import { TILE_SIZE, type TileEnvType } from "./rng";

const METERS_PER_DEG_LAT = 111320;

export interface GpsOrigin {
  lat: number;
  lon: number;
}

export function gpsToTile(lat: number, lon: number, origin: GpsOrigin) {
  const cosLat = Math.cos(origin.lat * Math.PI / 180);
  const metersEast  = (lon - origin.lon) * METERS_PER_DEG_LAT * cosLat;
  const metersSouth = (origin.lat - lat) * METERS_PER_DEG_LAT;
  return {
    tileX: Math.floor(metersEast  / TILE_SIZE),
    tileZ: Math.floor(metersSouth / TILE_SIZE),
  };
}

export function tileCenterGps(tileX: number, tileZ: number, origin: GpsOrigin) {
  const cosLat = Math.cos(origin.lat * Math.PI / 180);
  const metersEast  = (tileX + 0.5) * TILE_SIZE;
  const metersSouth = (tileZ + 0.5) * TILE_SIZE;
  return {
    lat: origin.lat - metersSouth / METERS_PER_DEG_LAT,
    lon: origin.lon + metersEast  / (METERS_PER_DEG_LAT * cosLat),
  };
}

let inMemoryOSMMap: Map<string, TileEnvType> | null = null;

const OSM_CACHE_KEY  = "catSim3d_osmMap";
const OSM_ORIGIN_KEY = "catSim3d_osmOrigin";

export function saveOSMCache(map: Map<string, TileEnvType>, origin: GpsOrigin) {
  const obj: Record<string, string> = {};
  map.forEach((v, k) => { obj[k] = v; });
  localStorage.setItem(OSM_CACHE_KEY,  JSON.stringify(obj));
  localStorage.setItem(OSM_ORIGIN_KEY, JSON.stringify(origin));
  inMemoryOSMMap = map;
}

export function loadOSMCache(): { map: Map<string, TileEnvType>; origin: GpsOrigin } | null {
  try {
    const raw    = localStorage.getItem(OSM_CACHE_KEY);
    const rawOrg = localStorage.getItem(OSM_ORIGIN_KEY);
    if (!raw || !rawOrg) return null;
    const obj    = JSON.parse(raw) as Record<string, string>;
    const origin = JSON.parse(rawOrg) as GpsOrigin;
    const map    = new Map<string, TileEnvType>(Object.entries(obj) as [string, TileEnvType][]);
    inMemoryOSMMap = map;
    return { map, origin };
  } catch {
    return null;
  }
}

export function clearOSMCache() {
  localStorage.removeItem(OSM_CACHE_KEY);
  localStorage.removeItem(OSM_ORIGIN_KEY);
  inMemoryOSMMap = null;
}

export function getOSMTileType(tileX: number, tileZ: number): TileEnvType | null {
  if (!inMemoryOSMMap) loadOSMCache();
  return inMemoryOSMMap?.get(`${tileX}:${tileZ}`) ?? null;
}

function pointInPolygon(
  px: number, pz: number,
  poly: { tileX: number; tileZ: number }[],
): boolean {
  let inside = false;
  const n = poly.length;
  let j = n - 1;
  for (let i = 0; i < n; i++) {
    const xi = poly[i].tileX, zi = poly[i].tileZ;
    const xj = poly[j].tileX, zj = poly[j].tileZ;
    if (((zi > pz) !== (zj > pz)) &&
        (px < (xj - xi) * (pz - zi) / (zj - zi) + xi)) {
      inside = !inside;
    }
    j = i;
  }
  return inside;
}

function markLine(
  coords: { lat: number; lon: number }[],
  origin: GpsOrigin,
  bufferTiles: number,
  type: TileEnvType,
  result: Map<string, TileEnvType>,
  priority: number,
  PRIO: Partial<Record<TileEnvType, number>>,
) {
  for (let i = 0; i < coords.length - 1; i++) {
    const { tileX: x0, tileZ: z0 } = gpsToTile(coords[i].lat, coords[i].lon, origin);
    const { tileX: x1, tileZ: z1 } = gpsToTile(coords[i + 1].lat, coords[i + 1].lon, origin);
    let cx = x0, cz = z0;
    const dx = Math.abs(x1 - cx), dz = Math.abs(z1 - cz);
    const sx = cx < x1 ? 1 : -1, sz = cz < z1 ? 1 : -1;
    let err = dx - dz;
    for (let step = 0; step < 400; step++) {
      for (let bx = -bufferTiles; bx <= bufferTiles; bx++) {
        for (let bz = -bufferTiles; bz <= bufferTiles; bz++) {
          const k = `${cx + bx}:${cz + bz}`;
          const existP = PRIO[result.get(k) ?? "PLAINS"] ?? 0;
          if (priority > existP) result.set(k, type);
        }
      }
      if (cx === x1 && cz === z1) break;
      const e2 = 2 * err;
      if (e2 > -dz) { err -= dz; cx += sx; }
      if (e2 <  dx) { err += dx; cz += sz; }
    }
  }
}

function markPolygon(
  coords: { lat: number; lon: number }[],
  origin: GpsOrigin,
  type: TileEnvType,
  result: Map<string, TileEnvType>,
  priority: number,
  PRIO: Partial<Record<TileEnvType, number>>,
) {
  const pts = coords.map(c => gpsToTile(c.lat, c.lon, origin));
  if (pts.length < 3) return;
  const minX = Math.min(...pts.map(p => p.tileX));
  const maxX = Math.max(...pts.map(p => p.tileX));
  const minZ = Math.min(...pts.map(p => p.tileZ));
  const maxZ = Math.max(...pts.map(p => p.tileZ));
  if ((maxX - minX) * (maxZ - minZ) > 400 * 400) return;
  for (let tx = minX; tx <= maxX; tx++) {
    for (let tz = minZ; tz <= maxZ; tz++) {
      if (pointInPolygon(tx + 0.5, tz + 0.5, pts)) {
        const k = `${tx}:${tz}`;
        const existP = PRIO[result.get(k) ?? "PLAINS"] ?? 0;
        if (priority > existP) result.set(k, type);
      }
    }
  }
}

function tagsToType(tags: Record<string, string>): TileEnvType | null {
  if (tags.natural === "coastline") return "SEA";
  if (tags.natural === "water" || tags.landuse === "water") return "SEA";
  if (tags.waterway === "river" || tags.waterway === "canal") return "RIVER";
  if (tags.waterway === "stream") return "RIVER";
  if (tags.natural === "beach") return "PYRAMID";
  if (tags.natural === "wood" || tags.landuse === "forest") return "FOREST";
  if (tags.landuse === "residential" || tags.landuse === "commercial") return "URBAN";
  if (tags.landuse === "industrial") return "FACTORY";
  if (tags.building) return "URBAN";
  if (tags.leisure === "park" || tags.leisure === "garden") return "PARK";
  if (tags.landuse === "farmland" || tags.landuse === "meadow" || tags.landuse === "grass") return "PLAINS";
  return null;
}

export async function fetchOSMTileMap(origin: GpsOrigin): Promise<Map<string, TileEnvType>> {
  const R    = 0.13;
  const bbox = `${origin.lat - R},${origin.lon - R},${origin.lat + R},${origin.lon + R}`;
  const query = `[out:json][timeout:30];(
    way["natural"~"^(water|coastline|wood|beach)$"](${bbox});
    relation["natural"="water"](${bbox});
    way["landuse"~"^(forest|water|residential|industrial|commercial|farmland|meadow|grass)$"](${bbox});
    way["waterway"~"^(river|stream|canal)$"](${bbox});
    way["building"](${bbox});
    way["leisure"~"^(park|garden)$"](${bbox});
    node(w);
  );out body;>;out skel qt;`;

  const resp = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `data=${encodeURIComponent(query)}`,
  });
  if (!resp.ok) throw new Error(`OSM ${resp.status}`);

  const data = await resp.json();

  const nodes = new Map<number, { lat: number; lon: number }>();
  for (const el of data.elements) {
    if (el.type === "node" && el.lat !== undefined) nodes.set(el.id, { lat: el.lat, lon: el.lon });
  }

  const PRIO: Partial<Record<TileEnvType, number>> = {
    SEA: 100, RIVER: 90, FOREST: 55, FACTORY: 45, URBAN: 35, PARK: 25, PYRAMID: 20, PLAINS: 10,
  };

  const result = new Map<string, TileEnvType>();

  for (const el of data.elements) {
    if (el.type !== "way" || !el.nodes || !el.tags) continue;
    const type = tagsToType(el.tags as Record<string, string>);
    if (!type) continue;

    const coords = (el.nodes as number[])
      .map((nid: number) => nodes.get(nid))
      .filter(Boolean) as { lat: number; lon: number }[];
    if (coords.length < 2) continue;

    const p = PRIO[type] ?? 0;

    if (el.tags.waterway) {
      const buf = (el.tags.waterway === "river" || el.tags.waterway === "canal") ? 2 : 1;
      markLine(coords, origin, buf, type, result, p, PRIO);
    } else {
      markPolygon(coords, origin, type, result, p, PRIO);
    }
  }

  return result;
}

export function floodFillWater(
  startX: number, startZ: number,
  osmMap: Map<string, TileEnvType>,
  existingTiles: Record<string, unknown>,
): Array<{ tileX: number; tileZ: number; type: TileEnvType }> {
  const startType = osmMap.get(`${startX}:${startZ}`);
  if (startType !== "SEA" && startType !== "RIVER") return [];

  const out: Array<{ tileX: number; tileZ: number; type: TileEnvType }> = [];
  const queue = [{ x: startX, z: startZ }];
  const seen  = new Set<string>([`${startX}:${startZ}`]);
  const MAX   = 4000;

  while (queue.length > 0 && out.length < MAX) {
    const { x, z } = queue.shift()!;
    const k    = `${x}:${z}`;
    const type = osmMap.get(k);
    if (type !== "SEA" && type !== "RIVER") continue;
    if (!existingTiles[k]) out.push({ tileX: x, tileZ: z, type });
    for (const [dx, dz] of [[-1,0],[1,0],[0,-1],[0,1]]) {
      const nk = `${x+dx}:${z+dz}`;
      if (!seen.has(nk)) { seen.add(nk); queue.push({ x: x+dx, z: z+dz }); }
    }
  }

  return out;
}
