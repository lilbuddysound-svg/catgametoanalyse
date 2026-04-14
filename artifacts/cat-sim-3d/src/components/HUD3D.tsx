import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";

interface Props {
  catName: string;
  tileX: number;
  tileZ: number;
  currentType: TileEnvType | null;
  tilesVisited: number;
  onShowMap: () => void;
  onNewGame: () => void;
}

export function HUD3D({ catName, tileX, tileZ, currentType, tilesVisited, onShowMap, onNewGame }: Props) {
  const envInfo = currentType ? TILE_ENV_TYPES[currentType] : null;
  const label = envInfo?.label ?? "Unknown";

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 10, pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", alignItems: "flex-start" }}>
        <div style={{
          background: "rgba(0,0,0,0.65)",
          borderRadius: 16,
          padding: "10px 16px",
          color: "#fff",
          fontFamily: "'Nunito', sans-serif",
          backdropFilter: "blur(6px)",
        }}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>🐱 {catName}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 2 }}>📍 Tile ({tileX}, {tileZ})</div>
          {currentType && (
            <div style={{
              fontSize: 13,
              marginTop: 6,
              padding: "3px 10px",
              borderRadius: 20,
              background: envInfo?.groundColor + "55",
              border: `1px solid ${envInfo?.groundColor}88`,
              display: "inline-block",
            }}>
              ✨ {label}
            </div>
          )}
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6 }}>
            🗺 {tilesVisited} tiles explored
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, pointerEvents: "auto" }}>
          <button
            onClick={onShowMap}
            style={btnStyle("#1a3a5c")}
          >
            Map
          </button>
          <button
            onClick={onNewGame}
            style={btnStyle("#3a1a1a")}
          >
            New Cat
          </button>
        </div>
      </div>

      <div style={{
        position: "fixed",
        bottom: 220,
        right: 12,
        background: "rgba(0,0,0,0.6)",
        borderRadius: 10,
        padding: "6px 10px",
        color: "rgba(255,255,255,0.7)",
        fontSize: 11,
        fontFamily: "'Nunito', sans-serif",
        lineHeight: 1.6,
        backdropFilter: "blur(4px)",
      }}>
        W/↑ Forward  •  S/↓ Reverse<br/>
        A/← Turn left  •  D/→ Turn right<br/>
        SPACE Jump  •  SHIFT Run
      </div>
    </div>
  );
}

function btnStyle(bg: string): React.CSSProperties {
  return {
    background: bg,
    border: "none",
    borderRadius: 12,
    padding: "8px 14px",
    color: "#fff",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "'Nunito', sans-serif",
    backdropFilter: "blur(4px)",
  };
}
