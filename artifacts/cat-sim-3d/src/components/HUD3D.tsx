import { TILE_ENV_TYPES, getTileVariant, type TileEnvType } from "@/lib/rng";
import type { Currency, GearSet } from "@/lib/storage";
import { LEVEL_THRESHOLDS } from "@/lib/levels";
export { LEVEL_THRESHOLDS, getLevel } from "@/lib/levels";

function timeIcon(hour: number): string {
  if (hour >= 5  && hour < 7)  return "🌅";
  if (hour >= 7  && hour < 17) return "☀️";
  if (hour >= 17 && hour < 20) return "🌇";
  return "🌙";
}
function hourLabel(hour: number): string {
  const h = Math.floor(hour), m = Math.floor((hour - h) * 60);
  const s = h < 12 ? "AM" : "PM", d = h % 12 === 0 ? 12 : h % 12;
  return `${d}:${m.toString().padStart(2, "0")} ${s}`;
}
function weatherIcon(w: string): string {
  const m: Record<string, string> = { rain: "🌧", snow: "❄️", fog: "🌫", storm: "⛈" };
  return m[w] ?? "";
}

interface Props {
  catName: string; tileX: number; tileZ: number;
  currentType: TileEnvType | null; tilesVisited: number;
  level: number; dayTime: number;
  currency: Currency; gear: GearSet;
  attackType: string;
  onShowMap: () => void; onNewGame: () => void; onOpenShop: () => void;
  canShop: boolean; isInWater: boolean;
}

function HomeArrow({ tileX, tileZ }: { tileX: number; tileZ: number }) {
  const isHome = tileX === 0 && tileZ === 0;
  const ang = (Math.atan2(-tileX, tileZ) * 180) / Math.PI;
  const dist = Math.round(Math.sqrt(tileX * tileX + tileZ * tileZ));
  return (
    <div style={{ background: "rgba(0,0,0,0.65)", borderRadius: 14, padding: "8px 12px", backdropFilter: "blur(6px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, minWidth: 56 }}>
      {isHome ? (
        <><div style={{ fontSize: 20 }}>🏠</div><div style={{ color: "#88ffaa", fontSize: 10, fontWeight: 700, fontFamily: "'Nunito',sans-serif" }}>Home!</div></>
      ) : (
        <><div style={{ width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${ang}deg)`, transition: "transform 0.3s ease" }}>
          <svg width="20" height="20" viewBox="0 0 20 20"><polygon points="10,1 17,17 10,13 3,17" fill="#88ffaa" stroke="rgba(0,0,0,0.4)" strokeWidth="0.5" /></svg>
        </div>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 10, fontFamily: "'Nunito',sans-serif" }}>{dist}t</div></>
      )}
    </div>
  );
}

function LevelBar({ level, tilesVisited }: { level: number; tilesVisited: number }) {
  const isMax = level >= 10;
  const next = isMax ? LEVEL_THRESHOLDS[9] : LEVEL_THRESHOLDS[level];
  const prev = LEVEL_THRESHOLDS[level - 1];
  const prog = isMax ? 1 : (tilesVisited - prev) / (next - prev);
  const stars = "★".repeat(Math.min(level, 9)) + (isMax ? "✨" : "");
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: isMax ? "#ffcc00" : "#aaddff", fontFamily: "'Nunito',sans-serif" }}>
          {isMax ? "✨ TRANSFORMED" : `Level ${level}`}
        </span>
        <span style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", fontFamily: "'Nunito',sans-serif" }}>
          {isMax ? "Max" : `${tilesVisited}/${next}`}
        </span>
      </div>
      <div style={{ height: 5, background: "rgba(255,255,255,0.15)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.min(prog * 100, 100)}%`, background: isMax ? "linear-gradient(90deg,#ff8c00,#ffcc00)" : "linear-gradient(90deg,#4488ff,#88ccff)", borderRadius: 3, transition: "width 0.4s ease" }} />
      </div>
      <div style={{ fontSize: 9, color: "rgba(255,220,50,0.8)", marginTop: 2, letterSpacing: 1, fontFamily: "monospace" }}>{stars}</div>
    </div>
  );
}

function GearRow({ gear }: { gear: GearSet }) {
  const ICONS: [keyof GearSet, string][] = [
    ["helmet","⛑️"],["glasses","🥽"],["necklace","📿"],
    ["wristband","💜"],["tunic","👘"],["armor","🛡️"],["tailband","🎀"],
  ];
  const owned = ICONS.filter(([k]) => gear[k]);
  if (owned.length === 0) return null;
  return (
    <div style={{ marginTop: 5, display: "flex", gap: 4, flexWrap: "wrap" }}>
      {owned.map(([, icon]) => (
        <span key={icon} style={{ fontSize: 14 }}>{icon}</span>
      ))}
    </div>
  );
}

export function HUD3D({
  catName, tileX, tileZ, currentType, tilesVisited, level, dayTime,
  currency = { feathers: 0, goldfish: 0, cotton: 0 },
  gear = { helmet: false, glasses: false, necklace: false, wristband: false, tunic: false, armor: false, tailband: false },
  attackType = "paw",
  onShowMap, onNewGame, onOpenShop, canShop = false, isInWater = false,
}: Props) {
  const envInfo  = currentType ? TILE_ENV_TYPES[currentType] : null;
  const label    = envInfo?.label ?? "Unknown";
  const variant  = currentType ? getTileVariant(tileX, tileZ) : null;
  const gravMult = variant?.gravityMultiplier ?? 1;
  const weather  = variant?.weather ?? "clear";
  const gravLabel = gravMult < 0.5 ? "🪶 Low-G" : gravMult > 1.4 ? "⬇️ Heavy-G" : null;
  const wIcon    = weatherIcon(weather);

  const attackIcon: Record<string, string> = {
    paw: "🐾", fire: "🔥", water: "💧", earth: "🪨", wind: "💨",
  };
  const aIcon = attackIcon[attackType] ?? "🐾";

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 10, pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", alignItems: "flex-start" }}>
        {/* Left panel */}
        <div style={{ background: "rgba(0,0,0,0.65)", borderRadius: 16, padding: "10px 16px", color: "#fff", fontFamily: "'Nunito',sans-serif", backdropFilter: "blur(6px)", minWidth: 190 }}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>🐱 {catName}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 2 }}>📍 Tile ({tileX}, {tileZ})</div>
          {currentType && (
            <div style={{ fontSize: 12, marginTop: 5, padding: "3px 10px", borderRadius: 20, background: (envInfo?.groundColor ?? "#555") + "55", border: `1px solid ${envInfo?.groundColor ?? "#555"}88`, display: "inline-block" }}>
              ✨ {label}
              {gravLabel && <span style={{ marginLeft: 6, fontSize: 10, opacity: 0.8 }}>{gravLabel}</span>}
              {wIcon && <span style={{ marginLeft: 5 }}>{wIcon}</span>}
              {isInWater && <span style={{ marginLeft: 5 }}>🌊</span>}
            </div>
          )}
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6 }}>
            🗺 {tilesVisited} tiles &nbsp;
            <span>{timeIcon(dayTime)} {hourLabel(dayTime)}</span>
          </div>
          <LevelBar level={level} tilesVisited={tilesVisited} />
          <GearRow gear={gear} />
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, pointerEvents: "auto", alignItems: "flex-end" }}>
          <HomeArrow tileX={tileX} tileZ={tileZ} />
          <button onClick={onShowMap} style={btnStyle("#1a3a5c")}>🗺 Map</button>
          {canShop && <button onClick={onOpenShop} style={btnStyle("#3a2a0a")}>🛒 Shop</button>}
          <button onClick={onNewGame} style={btnStyle("#3a1a1a")}>🐾 New Cat</button>
        </div>
      </div>

      {/* Currency bar */}
      <div style={{
        position: "fixed", bottom: 12, left: "50%", transform: "translateX(-50%)",
        background: "rgba(0,0,0,0.6)", borderRadius: 14, padding: "8px 20px",
        color: "#fff", fontFamily: "'Nunito',sans-serif",
        display: "flex", gap: 20, alignItems: "center",
        backdropFilter: "blur(5px)", pointerEvents: "none",
      }}>
        <span style={{ fontSize: 14, fontWeight: 700 }}>🪶 {currency.feathers}</span>
        <span style={{ fontSize: 14, fontWeight: 700 }}>🐟 {currency.goldfish}</span>
        <span style={{ fontSize: 14, fontWeight: 700 }}>🧶 {currency.cotton}</span>
        <span style={{ fontSize: 11, opacity: 0.55, marginLeft: 8 }}>{aIcon} {attackType}</span>
      </div>

      {/* Controls hint */}
      <div style={{
        position: "fixed", bottom: 55, right: 12,
        background: "rgba(0,0,0,0.6)", borderRadius: 10, padding: "6px 10px",
        color: "rgba(255,255,255,0.7)", fontSize: 11, fontFamily: "'Nunito',sans-serif",
        lineHeight: 1.6, backdropFilter: "blur(4px)", pointerEvents: "none",
      }}>
        W/↑ Forward  •  S/↓ Reverse<br />
        A/← Turn left  •  D/→ Turn right<br />
        SPACE Jump  •  SHIFT Run  •  CTRL Sneak<br />
        H Hiss  •  E Attack  •  B Shop (market)
      </div>
    </div>
  );
}

function btnStyle(bg: string): React.CSSProperties {
  return { background: bg, border: "none", borderRadius: 12, padding: "8px 14px", color: "#fff", fontSize: 13, cursor: "pointer", fontFamily: "'Nunito',sans-serif", backdropFilter: "blur(4px)" };
}
