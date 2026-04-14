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

function HomeArrow({ tileX, tileZ }: { tileX: number; tileZ: number }) {
  const isHome = tileX === 0 && tileZ === 0;
  const dx = -tileX;
  const dz = -tileZ;
  const angleDeg = (Math.atan2(dx, dz) * 180) / Math.PI;
  const dist = Math.round(Math.sqrt(dx * dx + dz * dz));

  return (
    <div style={{
      background: "rgba(0,0,0,0.65)",
      borderRadius: 14,
      padding: "8px 12px",
      backdropFilter: "blur(6px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
      minWidth: 56,
    }}>
      {isHome ? (
        <>
          <div style={{ fontSize: 20 }}>🏠</div>
          <div style={{ color: "#88ffaa", fontSize: 10, fontWeight: 700, fontFamily: "'Nunito', sans-serif" }}>
            Home!
          </div>
        </>
      ) : (
        <>
          <div style={{
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `rotate(${angleDeg}deg)`,
            transition: "transform 0.3s ease",
          }}>
            <svg width="20" height="20" viewBox="0 0 20 20">
              <polygon points="10,1 17,17 10,13 3,17" fill="#88ffaa" stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" />
            </svg>
          </div>
          <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, fontFamily: "'Nunito', sans-serif" }}>
            {dist}t
          </div>
        </>
      )}
    </div>
  );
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

        <div style={{ display: "flex", flexDirection: "column", gap: 8, pointerEvents: "auto", alignItems: "flex-end" }}>
          <HomeArrow tileX={tileX} tileZ={tileZ} />
          <button onClick={onShowMap} style={btnStyle("#1a3a5c")}>Map</button>
          <button onClick={onNewGame} style={btnStyle("#3a1a1a")}>New Cat</button>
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
        W/↑ Forward  •  S/↓ Reverse<br />
        A/← Turn left  •  D/→ Turn right<br />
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
