import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import type { SavedTile } from "@/lib/storage";
import { loadOSMCache } from "@/lib/osm";

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
}

const RADIUS = 6;
const CELL   = 13;
const SIZE   = (RADIUS * 2 + 1) * CELL;

export function Minimap({ visitedTiles, currentTileX, currentTileZ }: Props) {
  const osmCache = loadOSMCache();
  const osmOrigin = osmCache?.origin ?? null;
  const osmMap    = osmCache?.map    ?? null;

  const cells: React.ReactElement[] = [];

  for (let dz = -RADIUS; dz <= RADIUS; dz++) {
    for (let dx = -RADIUS; dx <= RADIUS; dx++) {
      const tx  = currentTileX + dx;
      const tz  = currentTileZ + dz;
      const key = `${tx}:${tz}`;
      const tile = visitedTiles[key];
      const isCur  = dx === 0 && dz === 0;
      const isHome = tx === 0 && tz === 0;

      const left = (dx + RADIUS) * CELL;
      const top  = (dz + RADIUS) * CELL;

      // Determine background
      let bg = "#050a10";
      if (tile) {
        const envType = tile.type as TileEnvType;
        const osmType = osmMap?.get(key) as TileEnvType | undefined;
        const resolvedType = osmType ?? envType;
        bg = (TILE_ENV_TYPES[resolvedType]?.groundColor ?? "#334455") + "cc";
      }
      if (isCur) bg = "rgba(255,255,60,0.75)";

      const showOsmImg = !!osmOrigin && tile;

      cells.push(
        <div key={key} style={{
          position: "absolute", left, top,
          width: CELL - 1, height: CELL - 1,
          background: bg,
          border: isCur
            ? "1.5px solid #ffff44"
            : isHome && tile ? "1.5px solid #88ff88"
            : "none",
          borderRadius: 1,
          overflow: "hidden",
          display: "block",
        }}>
          {/* OSM tile miniature (very rough positioning — just shows real map colors) */}
          {showOsmImg && osmOrigin && (() => {
            const zoom = 15;
            const n = Math.pow(2, zoom);
            const cosLat = Math.cos(osmOrigin.lat * Math.PI / 180);
            const metersPerTile = 150; // TILE_SIZE
            const lon = osmOrigin.lon + (tx * metersPerTile) / (111320 * cosLat);
            const lat = osmOrigin.lat - (tz * metersPerTile) / 111320;
            const latRad = lat * Math.PI / 180;
            const osmX = Math.floor(n * (lon + 180) / 360);
            const osmY = Math.floor(n * (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2);
            const tileSizeDeg = 360 / n;
            const tileTopLon  = osmX * tileSizeDeg - 180;
            const fracX = (lon - tileTopLon) / tileSizeDeg;
            const fracY = 0.5; // approximate vertical fraction
            const imgOffX = -(fracX * CELL * 8 - CELL / 2);
            const imgOffY = -(fracY * CELL * 8 - CELL / 2);
            return (
              <img
                src={`https://tile.openstreetmap.org/${zoom}/${osmX}/${osmY}.png`}
                alt=""
                draggable={false}
                style={{
                  position: "absolute",
                  left: imgOffX, top: imgOffY,
                  width: CELL * 8, height: CELL * 8,
                  imageRendering: "pixelated",
                  opacity: 0.55,
                  pointerEvents: "none",
                }}
              />
            );
          })()}
          {/* Cat and home icons */}
          {(isCur || (isHome && tile)) && (
            <span style={{
              position: "absolute", inset: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 8, zIndex: 2,
            }}>
              {isCur ? "🐱" : "🏠"}
            </span>
          )}
        </div>
      );
    }
  }

  return (
    <div style={{
      position: "fixed", bottom: 70, left: 16, zIndex: 15,
      background: "rgba(0,0,0,0.75)", borderRadius: 10, padding: 5,
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(255,255,255,0.15)",
      pointerEvents: "none",
    }}>
      <div style={{
        fontSize: 9, color: "rgba(255,255,255,0.45)", marginBottom: 3,
        fontFamily: "'Nunito',sans-serif", textAlign: "center",
      }}>
        MAP  ·  M
        {osmOrigin && <span style={{ marginLeft: 4, color: "#88ddaa" }}>· OSM</span>}
      </div>
      <div style={{ position: "relative", width: SIZE, height: SIZE, overflow: "hidden", borderRadius: 6 }}>
        {cells}
      </div>
    </div>
  );
}
