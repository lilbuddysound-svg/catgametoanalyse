import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";

interface VisitedTile {
  type: TileEnvType;
}

interface Props {
  visitedTiles: Record<string, VisitedTile>;
  currentTileX: number;
  currentTileZ: number;
  onClose: () => void;
}

export function Minimap3D({ visitedTiles, currentTileX, currentTileZ, onClose }: Props) {
  const keys = Object.keys(visitedTiles);
  const coords = keys.map(k => {
    const [x, z] = k.split(":").map(Number);
    return { x, z };
  });

  if (coords.length === 0) return null;

  const minX = Math.min(...coords.map(c => c.x)) - 1;
  const maxX = Math.max(...coords.map(c => c.x)) + 1;
  const minZ = Math.min(...coords.map(c => c.z)) - 1;
  const maxZ = Math.max(...coords.map(c => c.z)) + 1;
  const w = maxX - minX + 1;
  const h = maxZ - minZ + 1;
  const cellSize = Math.min(Math.floor(320 / Math.max(w, h)), 28);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.85)",
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(8px)",
    }}>
      <div style={{
        background: "#111", borderRadius: 20, padding: 24,
        maxWidth: "90vw", maxHeight: "85vh", overflow: "auto",
        fontFamily: "'Nunito', sans-serif", color: "#fff",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>🗺️ Explorer Map</h2>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.1)", border: "none",
            borderRadius: 8, color: "#fff", padding: "4px 12px",
            cursor: "pointer", fontSize: 14,
          }}>Close</button>
        </div>

        <div style={{ display: "grid", gap: 2, gridTemplateColumns: `repeat(${w}, ${cellSize}px)` }}>
          {Array.from({ length: h }, (_, zi) =>
            Array.from({ length: w }, (_, xi) => {
              const tx = minX + xi;
              const tz = minZ + zi;
              const key = `${tx}:${tz}`;
              const tile = visitedTiles[key];
              const isCurrent = tx === currentTileX && tz === currentTileZ;
              const color = tile ? TILE_ENV_TYPES[tile.type]?.groundColor : "#111";

              return (
                <div
                  key={`${xi}-${zi}`}
                  title={tile ? `(${tx},${tz}) ${TILE_ENV_TYPES[tile.type]?.label}` : `(${tx},${tz}) Unexplored`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    background: tile ? color : "#0a0a0a",
                    border: isCurrent ? "2px solid #ffff00" : "1px solid rgba(255,255,255,0.05)",
                    borderRadius: 3,
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: cellSize > 18 ? 11 : 8,
                    overflow: "hidden",
                  }}
                >
                  {isCurrent && <span style={{ fontSize: cellSize > 18 ? 14 : 10 }}>🐱</span>}
                  {!isCurrent && tile && tx === 0 && tz === 0 && <span style={{ fontSize: 10 }}>🏠</span>}
                </div>
              );
            })
          )}
        </div>

        <div style={{ marginTop: 14, fontSize: 12, opacity: 0.6 }}>
          {Object.keys(visitedTiles).length} tiles discovered
        </div>
      </div>
    </div>
  );
}
