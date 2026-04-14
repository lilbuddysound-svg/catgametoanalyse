import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TILE_ENV_TYPES, getTileVariant, type TileEnvType } from "@/lib/rng";
import type { Currency, GearSet, CatClass } from "@/lib/storage";
import { LEVEL_THRESHOLDS } from "@/lib/levels";
import { cooldownState } from "@/lib/cooldownState";
import { input } from "@/lib/input";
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

const CLASS_INFO: Record<CatClass, { icon: string; label: string; color: string; attackIcon: string; attackLabel: string }> = {
  predator: { icon: "🐾", label: "Predator",  color: "#7a1a1a", attackIcon: "🐾", attackLabel: "Paw Strike" },
  alchemist:{ icon: "🔥", label: "Alchemist", color: "#1a3a7a", attackIcon: "🔥", attackLabel: "Fireball"   },
  pharacat: { icon: "💚", label: "Phara-cat", color: "#1a5a2a", attackIcon: "💚", attackLabel: "Heal"       },
};

interface Props {
  catName: string; tileX: number; tileZ: number;
  currentType: TileEnvType | null; tilesVisited: number;
  level: number; dayTime: number;
  currency: Currency; gear: GearSet;
  attackType: string; catClass: CatClass;
  hp: number; maxHp: number;
  mapMode: 0 | 1 | 2;
  onCycleMap: () => void;
  onNewGame: () => void;
  onGoHome: () => void;
  onOpenShop: () => void;
  onOpenInventory: () => void;
  onAttack: () => void;
  canShop: boolean; isInWater: boolean;
}

function HomeArrow({ tileX, tileZ }: { tileX: number; tileZ: number }) {
  const isHome = tileX === 0 && tileZ === 0;
  const ang  = (Math.atan2(-tileX, tileZ) * 180) / Math.PI;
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
  const next  = isMax ? LEVEL_THRESHOLDS[9] : LEVEL_THRESHOLDS[level];
  const prev  = LEVEL_THRESHOLDS[level - 1];
  const prog  = isMax ? 1 : (tilesVisited - prev) / (next - prev);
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

function HpBar({ hp, maxHp }: { hp: number; maxHp: number }) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const color = pct > 55 ? "#22c55e" : pct > 28 ? "#eab308" : "#ef4444";
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#d1fae5", fontFamily: "'Nunito',sans-serif" }}>❤ HP</span>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontFamily: "'Nunito',sans-serif" }}>{hp}/{maxHp}</span>
      </div>
      <div style={{ height: 8, background: "rgba(0,0,0,0.4)", borderRadius: 6, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{
          height: "100%",
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}, ${color}bb)`,
          borderRadius: 6,
          transition: "width 0.4s ease, background 0.6s ease",
          boxShadow: `0 0 6px ${color}88`,
        }} />
      </div>
    </div>
  );
}

// Modes: 0=minimap visible, 1=full GeoMap, 2=off — labels show what pressing will DO
const MAP_LABELS: Record<number, string> = { 0: "🗺 Full", 1: "🗺 Mini", 2: "🗺 Off" };

function cooldownArcPath(progress: number): string {
  if (progress <= 0) return "";
  if (progress >= 0.9999) return "M 0 0 L 0 -27 A 27 27 0 1 1 -0.001 -27 Z";
  const angle = progress * 2 * Math.PI;
  const x = Math.sin(angle) * 27;
  const y = -Math.cos(angle) * 27;
  const largeArc = progress > 0.5 ? 1 : 0;
  return `M 0 0 L 0 -27 A 27 27 0 ${largeArc} 1 ${x.toFixed(3)} ${y.toFixed(3)} Z`;
}

function useAbilityCooldown() {
  const [cooldownProg, setCooldownProg] = useState(0);
  const [chargeProg, setChargeProg]     = useState(0);
  const [isReady, setIsReady]           = useState(false);
  const wasOnCooldown = useRef(false);
  useEffect(() => {
    let raf: number;
    let readyTimer: ReturnType<typeof setTimeout> | null = null;
    const tick = () => {
      const now = Date.now();
      const remaining = cooldownState.endMs - now;
      const prog = remaining > 0 ? remaining / cooldownState.duration : 0;
      setCooldownProg(prog);
      // Detect transition from on-cooldown → ready → flash pulse
      if (wasOnCooldown.current && prog === 0) {
        setIsReady(true);
        if (readyTimer) clearTimeout(readyTimer);
        readyTimer = setTimeout(() => setIsReady(false), 420);
      }
      wasOnCooldown.current = prog > 0;
      const chargeElapsed = cooldownState.chargeStartMs > 0 ? now - cooldownState.chargeStartMs : 0;
      setChargeProg(cooldownState.chargeStartMs > 0 ? Math.min(chargeElapsed / cooldownState.chargeDuration, 1) : 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); if (readyTimer) clearTimeout(readyTimer); };
  }, []);
  return { cooldownProg, chargeProg, isReady };
}

export function HUD3D({
  catName, tileX, tileZ, currentType, tilesVisited, level, dayTime,
  currency = { feathers: 0, goldfish: 0, cotton: 0 },
  gear = { helmet: false, glasses: false, necklace: false, wristband: false, tunic: false, armor: false, tailband: false },
  attackType = "paw", catClass = "predator",
  hp = 100, maxHp = 100,
  mapMode = 0, onCycleMap, onNewGame, onGoHome, onOpenShop, onOpenInventory,
  canShop = false, isInWater = false, onAttack,
}: Props) {
  const envInfo  = currentType ? TILE_ENV_TYPES[currentType] : null;
  const label    = envInfo?.label ?? "Unknown";
  const variant  = currentType ? getTileVariant(tileX, tileZ) : null;
  const gravMult = variant?.gravityMultiplier ?? 1;
  const weather  = variant?.weather ?? "clear";
  const gravLabel = gravMult < 0.5 ? "🪶 Low-G" : gravMult > 1.4 ? "⬇️ Heavy-G" : null;
  const wIcon    = weatherIcon(weather);

  const cls = CLASS_INFO[catClass] ?? CLASS_INFO.predator;
  const { cooldownProg, chargeProg, isReady } = useAbilityCooldown();

  const attackIcon: Record<string, string> = {
    paw: "🐾", fire: "🔥", water: "💧", earth: "🪨", wind: "💨", heal: "💚",
  };
  const aIcon = attackIcon[attackType] ?? "🐾";
  void aIcon; void gear;

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 30, pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", alignItems: "flex-start" }}>
        {/* Left panel */}
        <div style={{ background: "rgba(0,0,0,0.65)", borderRadius: 16, padding: "10px 16px", color: "#fff", fontFamily: "'Nunito',sans-serif", backdropFilter: "blur(6px)", minWidth: 200 }}>
          {/* Cat name + class badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 17 }}>🐱 {catName}</span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: cls.color + "cc", border: `1px solid ${cls.color}`, letterSpacing: 0.5 }}>
              {cls.icon} {cls.label}
            </span>
          </div>
          <HpBar hp={hp} maxHp={maxHp} />
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 6, marginBottom: 2 }}>📍 Tile ({tileX}, {tileZ})</div>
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
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, pointerEvents: "auto", alignItems: "flex-end" }}>
          <HomeArrow tileX={tileX} tileZ={tileZ} />
          <button onClick={onCycleMap}      style={btnStyle(mapMode > 0 ? "#1a4a6c" : "#1a3a5c")}>{MAP_LABELS[mapMode]}  <span style={{ opacity: 0.5, fontSize: 10 }}>M</span></button>
          <button onClick={onOpenInventory} style={btnStyle("#2a1a4a")}>🎒 Bag  <span style={{ opacity: 0.5, fontSize: 10 }}>Q</span></button>
          {canShop && <button onClick={onOpenShop} style={btnStyle("#3a2a0a")}>🛒 Shop  <span style={{ opacity: 0.5, fontSize: 10 }}>B</span></button>}
          <button onClick={onGoHome}        style={btnStyle("#1a3a1a")}>🏠 Home</button>
          <button onClick={onNewGame}       style={btnStyle("#3a1a1a")}>🐾 New Cat</button>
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
        <span style={{ fontSize: 11, opacity: 0.55, marginLeft: 8 }}>{cls.icon} {cls.label}</span>
      </div>

      {/* Controls hint */}
      <div style={{
        position: "fixed", bottom: 55, right: 16,
        background: "rgba(0,0,0,0.55)", borderRadius: 10, padding: "5px 9px",
        color: "rgba(255,255,255,0.6)", fontSize: 10, fontFamily: "'Nunito',sans-serif",
        lineHeight: 1.6, backdropFilter: "blur(4px)", pointerEvents: "none",
      }}>
        W/↑ Fwd · S/↓ Rev · A/← · D/→<br />
        SPACE Jump · SHIFT Run · CTRL Sneak<br />
        H Hiss · E {cls.attackLabel} · M Map · Q Bag
      </div>

      {/* Class action button with cooldown overlay */}
      <div style={{ position: "fixed", bottom: 192, right: 108, pointerEvents: "auto", zIndex: 25 }}>
        {/* Charge bar for Alchemist (appears below button during wind-up) */}
        {chargeProg > 0 && (
          <div style={{
            position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)",
            width: 58, height: 5, background: "rgba(0,0,0,0.55)", borderRadius: 3, overflow: "hidden",
          }}>
            <div style={{
              height: "100%", width: `${chargeProg * 100}%`,
              background: "linear-gradient(90deg, #ffaa00, #ff4400)",
              borderRadius: 3, transition: "width 0.05s linear",
              boxShadow: "0 0 6px #ff660099",
            }} />
          </div>
        )}
        <button
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            onAttack();
            input.attackHeld = true;
          }}
          onPointerUp={() => { input.attackHeld = false; }}
          onPointerLeave={() => { input.attackHeld = false; }}
          style={{
            position: "relative", width: 62, height: 62, borderRadius: "50%",
            background: `radial-gradient(circle at 40% 35%, ${cls.color}dd, ${cls.color}88)`,
            border: cooldownProg > 0 ? "2.5px solid rgba(255,255,255,0.18)" : isReady ? "2.5px solid #ffffff" : "2.5px solid rgba(255,255,255,0.35)",
            color: "#fff", fontSize: 24, cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
            boxShadow: cooldownProg > 0
              ? `0 2px 10px rgba(0,0,0,0.55)`
              : isReady
                ? `0 4px 22px rgba(0,0,0,0.55), 0 0 22px ${cls.color}cc, 0 0 40px ${cls.color}55`
                : `0 4px 18px rgba(0,0,0,0.55), 0 0 10px ${cls.color}55`,
            fontFamily: "'Nunito',sans-serif",
            opacity: cooldownProg > 0 ? 0.7 : 1,
            transform: isReady ? "scale(1.12)" : "scale(1)",
            transition: "opacity 0.15s, box-shadow 0.2s, transform 0.15s, border 0.15s",
          }}>
          {cls.attackIcon}
          <span style={{ fontSize: 9, opacity: 0.85, letterSpacing: 0.3, lineHeight: 1 }}>E</span>
          {/* Cooldown sweep overlay */}
          {cooldownProg > 0 && (
            <svg
              viewBox="-31 -31 62 62"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", borderRadius: "50%", overflow: "hidden" }}>
              <path d={cooldownArcPath(cooldownProg)} fill="rgba(0,0,0,0.55)" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

function btnStyle(bg: string): CSSProperties {
  return { background: bg, border: "none", borderRadius: 12, padding: "8px 14px", color: "#fff", fontSize: 13, cursor: "pointer", fontFamily: "'Nunito',sans-serif", backdropFilter: "blur(4px)" };
}
