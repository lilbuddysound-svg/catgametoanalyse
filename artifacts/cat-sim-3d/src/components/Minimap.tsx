import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import type { SavedTile } from "@/lib/storage";

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
}

const RADIUS = 6;
const CELL   = 12;
const SIZE   = (RADIUS * 2 + 1) * CELL;

export function Minimap({ visitedTiles, currentTileX, currentTileZ }: Props) {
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

      let bg = "#050a10";
      if (tile) bg = (TILE_ENV_TYPES[tile.type as TileEnvType]?.groundColor ?? "#334455") + "cc";
      if (isCur) bg = "rgba(255,255,60,0.65)";

      cells.push(
        <div key={key} style={{
          position: "absolute", left, top, width: CELL - 1, height: CELL - 1,
          background: bg,
          border: isCur ? "1px solid #ffff44" : isHome && tile ? "1px solid #88ff88" : "none",
          borderRadius: 1,
          display: isCur || isHome ? "flex" : "none",
          alignItems: "center", justifyContent: "center",
          fontSize: 8,
        }}>
          {isCur ? "🐱" : isHome && tile ? "🏠" : ""}
        </div>
      );
    }
  }

  return (
    <div style={{
      position: "fixed", bottom: 70, left: 16, zIndex: 15,
      background: "rgba(0,0,0,0.75)", borderRadius: 10, padding: 6,
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(255,255,255,0.15)",
      pointerEvents: "none",
    }}>
      <div style={{ fontSize: 9, color: "rgba(255,255,255,0.45)", marginBottom: 4, fontFamily: "'Nunito',sans-serif", textAlign: "center" }}>
        MAP  ·  M
      </div>
      <div style={{ position: "relative", width: SIZE, height: SIZE, overflow: "hidden", borderRadius: 6 }}>
        {cells}
      </div>
    </div>
  );
}
