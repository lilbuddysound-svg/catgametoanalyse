import { useState, useCallback, useEffect, useRef } from "react";
import { World3D } from "@/components/World3D";
import { HUD3D } from "@/components/HUD3D";
import { getLevel, LEVEL_THRESHOLDS } from "@/lib/levels";
import { MobileControls } from "@/components/MobileControls";
import { GeoMap } from "@/components/GeoMap";
import { Minimap } from "@/components/Minimap";
import { Inventory } from "@/components/Inventory";
import { Shop, type ShopItem } from "@/components/Shop";
import { PawOverlay } from "@/components/PawOverlay";
import { WindEffect } from "@/components/WindEffect";
import type { CurrencyType } from "@/components/Collectibles";
import {
  loadCat, saveCat, clearAll, loadTiles,
  loadCurrency, saveCurrency, loadGear, saveGear,
  loadEquipped, saveEquipped,
  loadCustomization, saveCustomization,
  type SavedTile, type Currency, type GearSet, type CatCustomization, type CatClass,
} from "@/lib/storage";
import { tileTypeFromCoords, type TileEnvType } from "@/lib/rng";
import { input } from "@/lib/input";
import { cooldownState } from "@/lib/cooldownState";
import { loadOSMCache } from "@/lib/osm";

const CAT_COLORS = [
  { name: "Ginger",  value: "#d4956e" },
  { name: "Grey",    value: "#8a8a92" },
  { name: "Black",   value: "#1e1e24" },
  { name: "White",   value: "#ece8e0" },
  { name: "Calico",  value: "#c87840" },
  { name: "Siamese", value: "#c4a88c" },
  { name: "Blue",    value: "#6a8aaa" },
  { name: "Tabby",   value: "#8a6835" },
];

const CLASSES: { key: CatClass; icon: string; name: string; desc: string; color: string; attackType: CatCustomization["attackType"] }[] = [
  {
    key: "predator", icon: "🐾", name: "Predator",
    desc: "Paw melee fighter. Damage resistant. Crouch 3 seconds to turn nearly invisible.",
    color: "#7a1a1a", attackType: "paw",
  },
  {
    key: "alchemist", icon: "🔥", name: "Alchemist",
    desc: "Hurls fireballs from distance. Slightly slower, but lethal from afar.",
    color: "#1a3a7a", attackType: "fire",
  },
  {
    key: "pharacat", icon: "💚", name: "Phara-cat",
    desc: "No attack. Heals with E. Auto-jumps from danger. Idle self-regen is very fast.",
    color: "#1a5a2a", attackType: "heal",
  },
];

interface SetupProps { onStart: (name: string, custom: CatCustomization) => void }

function SetupScreen({ onStart }: SetupProps) {
  const saved = loadCustomization();
  const [name, setName]       = useState("");
  const [color, setColor]     = useState(saved?.furColor ?? "#d4956e");
  const [cls, setCls]         = useState<CatClass>(saved?.catClass ?? "predator");

  const selectedClass = CLASSES.find(c => c.key === cls) ?? CLASSES[0];

  const handleBegin = () => {
    if (!name.trim()) return;
    onStart(name.trim(), { furColor: color, attackType: selectedClass.attackType, catClass: cls });
  };

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "linear-gradient(135deg,#0d0d1a 0%,#1a0d2e 50%,#0d1a2e 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito',sans-serif", overflowY: "auto", padding: "20px 0",
    }}>
      <div style={{
        background: "rgba(255,255,255,0.05)", borderRadius: 24, padding: "32px 40px",
        maxWidth: 460, width: "90%", textAlign: "center",
        border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)",
      }}>
        <div style={{ fontSize: 56, marginBottom: 6 }}>🐱</div>
        <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 800, margin: "0 0 4px" }}>Cat Simulator 3D</h1>
        <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, margin: "0 0 24px" }}>
          Explore the real world. Every tile hides something different.
        </p>

        <input
          value={name} onChange={e => setName(e.target.value)} placeholder="Name your cat…"
          maxLength={20}
          style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.08)", color: "#fff", fontSize: 15, fontFamily: "'Nunito',sans-serif", boxSizing: "border-box", marginBottom: 20, outline: "none" }}
          onKeyDown={e => { if (e.key === "Enter") handleBegin(); }}
        />

        {/* Class selection */}
        <div style={{ marginBottom: 22, textAlign: "left" }}>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, marginBottom: 10, fontWeight: 700 }}>CHOOSE CLASS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {CLASSES.map(c => (
              <button key={c.key} onClick={() => setCls(c.key)} style={{
                padding: "12px 16px", borderRadius: 12, border: "none", cursor: "pointer",
                background: cls === c.key ? c.color + "cc" : "rgba(255,255,255,0.05)",
                outline: cls === c.key ? `2px solid ${c.color}` : "1px solid rgba(255,255,255,0.08)",
                color: "#fff", fontFamily: "'Nunito',sans-serif", textAlign: "left",
                display: "flex", alignItems: "flex-start", gap: 12, transition: "all 0.18s ease",
              }}>
                <span style={{ fontSize: 26, lineHeight: 1 }}>{c.icon}</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 3 }}>{c.name}</div>
                  <div style={{ fontSize: 11, opacity: 0.72, lineHeight: 1.5 }}>{c.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Fur colour */}
        <div style={{ marginBottom: 20, textAlign: "left" }}>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, marginBottom: 8, fontWeight: 700 }}>FUR COLOUR</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {CAT_COLORS.map(c => (
              <button key={c.value} onClick={() => setColor(c.value)} title={c.name} style={{
                width: 36, height: 36, borderRadius: "50%", border: color === c.value ? "3px solid #fff" : "2px solid rgba(255,255,255,0.2)",
                background: c.value, cursor: "pointer", transition: "transform 0.1s",
                transform: color === c.value ? "scale(1.18)" : "scale(1)",
              }} />
            ))}
          </div>
        </div>

        {/* Preview */}
        <div style={{ width: 60, height: 60, background: color, borderRadius: "50%", margin: "0 auto 20px", border: `3px solid ${selectedClass.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>
          {selectedClass.icon}
        </div>

        <button
          onClick={handleBegin} disabled={!name.trim()}
          style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: name.trim() ? `linear-gradient(135deg,${selectedClass.color},${selectedClass.color}88)` : "rgba(255,255,255,0.1)", color: name.trim() ? "#fff" : "rgba(255,255,255,0.3)", fontSize: 16, fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed", fontFamily: "'Nunito',sans-serif" }}>
          Begin Adventure as {selectedClass.name}
        </button>

        <div style={{ marginTop: 16, color: "rgba(255,255,255,0.3)", fontSize: 11, lineHeight: 1.6 }}>
          W/A/S/D move  •  SPACE jump  •  SHIFT run  •  CTRL sneak<br />
          H Hiss  •  E Attack/Heal  •  B Shop  •  M Map  •  Q Inventory
        </div>
      </div>
    </div>
  );
}

interface LevelUpBannerProps {
  level: number; isTransformOffer: boolean;
  onTransform: () => void; onDismiss: () => void;
}

function LevelUpBanner({ level, isTransformOffer, onTransform, onDismiss }: LevelUpBannerProps) {
  useEffect(() => {
    if (!isTransformOffer) { const t = setTimeout(onDismiss, 3200); return () => clearTimeout(t); }
  }, [isTransformOffer, onDismiss]);

  if (isTransformOffer) {
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Nunito',sans-serif" }}>
        <div style={{ background: "linear-gradient(135deg,#1a0a00,#3a1a00)", border: "2px solid #ffaa00", borderRadius: 28, padding: "40px 44px", maxWidth: 420, width: "90%", textAlign: "center", color: "#fff", boxShadow: "0 0 80px rgba(255,150,0,0.4)" }}>
          <div style={{ fontSize: 72, marginBottom: 8, filter: "drop-shadow(0 0 16px #ffaa00)" }}>✨🐱✨</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#ffcc44", margin: "0 0 10px" }}>10,000 Tiles Explored!</h2>
          <p style={{ fontSize: 15, opacity: 0.85, margin: "0 0 10px", lineHeight: 1.6 }}>You've wandered the world as a tiny kitten and discovered 10,000 unique places.</p>
          <p style={{ fontSize: 14, opacity: 0.7, margin: "0 0 28px", lineHeight: 1.5 }}>The world offers you a transformation — grow into a <strong>bigger, glowing kitten</strong>.</p>
          <button onClick={onTransform} style={{ width: "100%", padding: "14px", borderRadius: 14, border: "none", background: "linear-gradient(135deg,#ff6600,#ffcc00)", color: "#1a0000", fontSize: 17, fontWeight: 800, cursor: "pointer", fontFamily: "'Nunito',sans-serif", marginBottom: 12, boxShadow: "0 4px 24px rgba(255,150,0,0.5)" }}>✨ Transform into a Bigger Kitten</button>
          <button onClick={onDismiss} style={{ width: "100%", padding: "10px", borderRadius: 14, border: "none", background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontSize: 13, cursor: "pointer", fontFamily: "'Nunito',sans-serif" }}>Stay as tiny kitten</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)", zIndex: 60, pointerEvents: "none", animation: "fadeSlideIn 0.4s ease" }}>
      <style>{`@keyframes fadeSlideIn { from { opacity:0; transform:translateX(-50%) translateY(-20px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }`}</style>
      <div style={{ background: "linear-gradient(135deg,#1a3060,#3060c0)", border: "2px solid #88aaff", borderRadius: 20, padding: "18px 32px", textAlign: "center", color: "#fff", fontFamily: "'Nunito',sans-serif", boxShadow: "0 4px 32px rgba(80,120,255,0.5)", backdropFilter: "blur(8px)" }}>
        <div style={{ fontSize: 28, marginBottom: 4 }}>⬆️</div>
        <div style={{ fontWeight: 800, fontSize: 20, color: "#aaddff" }}>Level {level}!</div>
        <div style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>
          {level < 10 ? `Next level at ${LEVEL_THRESHOLDS[level].toLocaleString()} tiles` : "Maximum level reached!"}
        </div>
        {level >= 5 && <div style={{ fontSize: 12, marginTop: 4, color: "#88ffcc" }}>🌊 Swimming unlocked!</div>}
      </div>
    </div>
  );
}

function GpsPrompt() {
  const [show, setShow] = useState(() => !loadOSMCache()?.origin);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    if (loadOSMCache()?.origin) setShow(false);
  }, []);

  if (!show) return null;

  const request = () => {
    setRequesting(true);
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        () => { setShow(false); window.location.reload(); },
        () => { setRequesting(false); setShow(false); },
        { enableHighAccuracy: false, timeout: 8000 }
      );
    } else { setShow(false); }
  };

  return (
    <div style={{
      position: "fixed", bottom: 130, left: "50%", transform: "translateX(-50%)",
      zIndex: 25, pointerEvents: "auto",
      background: "rgba(10,20,40,0.88)", border: "1px solid rgba(100,180,255,0.3)",
      borderRadius: 14, padding: "9px 16px",
      display: "flex", alignItems: "center", gap: 10,
      backdropFilter: "blur(8px)", fontFamily: "'Nunito',sans-serif",
      maxWidth: "90vw",
    }}>
      <span style={{ fontSize: 18 }}>🌍</span>
      <span style={{ color: "rgba(200,230,255,0.85)", fontSize: 12, flex: 1 }}>
        Share location for real-world terrain
      </span>
      <button onClick={request} disabled={requesting} style={{
        background: "rgba(80,160,255,0.25)", border: "1px solid rgba(100,180,255,0.5)",
        borderRadius: 9, color: "#88ccff", fontSize: 11, padding: "4px 10px",
        cursor: "pointer", fontFamily: "'Nunito',sans-serif", flexShrink: 0,
      }}>
        {requesting ? "…" : "Enable"}
      </button>
      <button onClick={() => setShow(false)} style={{
        background: "none", border: "none", color: "rgba(255,255,255,0.35)",
        fontSize: 16, cursor: "pointer", padding: 0, lineHeight: 1,
      }}>✕</button>
    </div>
  );
}

export default function App() {
  const [catName, setCatName]   = useState<string | null>(() => loadCat()?.name ?? null);
  const [custom, setCustom]     = useState<CatCustomization | null>(() => {
    const c = loadCustomization();
    if (c && !c.catClass) return { ...c, catClass: "predator" as CatClass };
    return c;
  });
  const [currentTile, setCurrentTile] = useState({ x: 0, z: 0 });
  const [currentType, setCurrentType] = useState<TileEnvType | null>(null);
  const [tilesVisited, setTilesVisited] = useState(() => Object.keys(loadTiles()).length || 1);
  // Start populated so minimap shows tiles immediately (mode 0 = minimap on by default)
  const [visitedSnapshot, setVisitedSnapshot] = useState<Record<string, SavedTile>>(loadTiles);

  const [mapMode, setMapMode]     = useState<0 | 1 | 2>(0);
  const [showInventory, setShowInventory] = useState(false);
  const [showShop, setShowShop]   = useState(false);
  const [showNewCatConfirm, setShowNewCatConfirm] = useState(false);
  const [isTransformed, setIsTransformed] = useState(false);
  const [dayTime, setDayTime]     = useState(8);
  const [currency, setCurrency]   = useState<Currency>(() => loadCurrency());
  const [gear, setGear]           = useState<GearSet>(() => loadGear());
  const [equipped, setEquipped]   = useState<GearSet>(() => loadEquipped());

  // HP system
  const hpRef           = useRef(100);
  const [hp, setHp]     = useState(100);
  const prevHpRef       = useRef(100);

  // Refs for stale-closure-safe interval
  const currentTypeRef = useRef<TileEnvType | null>(null);
  const catClassRef    = useRef<CatClass>("predator");
  const levelRef       = useRef(1);

  // Paw-grab overlay state
  const [pawsActive, setPawsActive]   = useState(false);
  const [pawEscCount, setPawEscCount] = useState(0);

  const level        = getLevel(tilesVisited);
  const prevLevelRef = useRef(level);
  const [levelUpState, setLevelUpState] = useState<{ level: number; isTransformOffer: boolean } | null>(null);

  // Keep refs current
  currentTypeRef.current = currentType;
  catClassRef.current    = custom?.catClass ?? "predator";
  levelRef.current       = level;

  useEffect(() => {
    if (level > prevLevelRef.current) {
      prevLevelRef.current = level;
      setLevelUpState({ level, isTransformOffer: level >= 10 });
    }
  }, [level]);

  // HP regen / swim damage — runs every 500ms
  useEffect(() => {
    const id = setInterval(() => {
      const cls        = catClassRef.current;
      const type       = currentTypeRef.current;
      const lvl        = levelRef.current;
      const isSwimming = (type === "RIVER" || type === "SEA") && lvl >= 5;
      const isMoving   = input.forward || input.backward || input.left || input.right;

      let delta = 0;
      // Cold water damage
      if (isSwimming) {
        delta -= cls === "predator" ? 0.5 : cls === "pharacat" ? 1.5 : 1.0;
      }
      // Regen
      if (!isSwimming) {
        if (cls === "pharacat" && !isMoving) {
          delta += 3;   // ~6 HP/s when idle
        } else {
          delta += 0.06; // slow regen ~0.12 HP/s
        }
      }

      const prev = hpRef.current;
      hpRef.current = Math.max(0, Math.min(100, hpRef.current + delta));

      // Pharacat auto-jumps when taking damage
      if (hpRef.current < prev && cls === "pharacat") {
        input.autoJump = true;
      }

      prevHpRef.current = hpRef.current;
      setHp(Math.round(hpRef.current));
    }, 500);
    return () => clearInterval(id);
  }, []);

  const cycleMap = useCallback(() => {
    setVisitedSnapshot(loadTiles());
    setMapMode(m => ((m + 1) % 3) as 0 | 1 | 2);
  }, []);

  const handleAttack = useCallback(() => {
    const cls = catClassRef.current;
    if (cls === "pharacat") {
      if (cooldownState.endMs > Date.now()) return;
      hpRef.current = Math.min(100, hpRef.current + 18);
      setHp(Math.round(hpRef.current));
      const PHARACAT_CD = 5000;
      cooldownState.endMs = Date.now() + PHARACAT_CD;
      cooldownState.duration = PHARACAT_CD;
    } else {
      input.attack = true;
      input.attackHeld = true;
      input.attackConsumed = false;
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === "KeyM") cycleMap();
      if (e.code === "KeyQ") setShowInventory(v => !v);
      // E keydown: start attack/charge. E keyup: release charge (handled by World3D updateInput too)
      if (e.code === "KeyE") handleAttack();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === "KeyE") input.attackHeld = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [cycleMap, handleAttack]);

  const handleStart = useCallback((name: string, c: CatCustomization) => {
    saveCat({ name }); saveCustomization(c);
    setCatName(name); setCustom(c);
  }, []);

  const handleTileChange = useCallback(() => {
    setTilesVisited(p => p + 1);
    // Keep minimap snapshot in sync whenever a new tile is visited
    setVisitedSnapshot(loadTiles());
  }, []);
  const handleGetCurrentTile = useCallback((tileX: number, tileZ: number) => {
    setCurrentTile({ x: tileX, z: tileZ });
    const saved = loadTiles()[`${tileX}:${tileZ}`];
    setCurrentType(saved?.type ?? tileTypeFromCoords(tileX, tileZ));
  }, []);
  const handleGoHome      = useCallback(() => { input.goHome = true; }, []);
  const handleNewGame     = useCallback(() => { setShowNewCatConfirm(true); }, []);
  const handleTransform      = useCallback(() => { setIsTransformed(true); setLevelUpState(null); }, []);
  const handleDismissLevelUp = useCallback(() => setLevelUpState(null), []);
  const handleDayTimeChange  = useCallback((t: number) => setDayTime(t), []);
  const handleOpenShop       = useCallback(() => setShowShop(true), []);

  const handleCollect = useCallback((type: CurrencyType) => {
    setCurrency(prev => {
      const next = { ...prev };
      if (type === "feather")  next.feathers++;
      if (type === "goldfish") next.goldfish++;
      if (type === "cotton")   next.cotton++;
      saveCurrency(next);
      return next;
    });
  }, []);

  const handleBuy = useCallback((item: ShopItem) => {
    setCurrency(prev => {
      const cost = item.cost;
      if ((prev.feathers < (cost.feathers ?? 0)) ||
          (prev.goldfish  < (cost.goldfish  ?? 0)) ||
          (prev.cotton    < (cost.cotton    ?? 0))) return prev;
      const next: Currency = {
        feathers: prev.feathers - (cost.feathers ?? 0),
        goldfish:  prev.goldfish  - (cost.goldfish  ?? 0),
        cotton:    prev.cotton    - (cost.cotton    ?? 0),
      };
      saveCurrency(next);
      setGear(prevG => {
        const nextG = { ...prevG, [item.key]: true };
        saveGear(nextG);
        return nextG;
      });
      return next;
    });
  }, []);

  const handleEquip = useCallback((key: keyof GearSet, equip: boolean) => {
    setEquipped(prev => {
      const next = { ...prev, [key]: equip };
      saveEquipped(next);
      return next;
    });
  }, []);

  const handlePawsChange = useCallback((active: boolean, count: number) => {
    setPawsActive(active);
    setPawEscCount(count);
  }, []);

  // Night vision CSS filter — applied only to the 3D canvas wrapper
  const isNight  = dayTime < 5.5 || dayTime > 20.5;
  const nvFilter = isNight
    ? "brightness(2.0) hue-rotate(98deg) saturate(0.48) contrast(1.1)"
    : "none";

  const canShop  = currentType === "MARKET_BAZAAR";
  const catClass = custom?.catClass ?? "predator";

  if (!catName || !custom) return <SetupScreen onStart={handleStart} />;

  const anyModalOpen = mapMode === 1 || showInventory || showShop;

  return (
    <>
      {/* Night vision wrapper — only applies to the 3D canvas, not HUD */}
      <div style={{ position: "fixed", inset: 0, filter: nvFilter, transition: "filter 3s ease" }}>
        <World3D
          isTransformed={isTransformed}
          furColor={custom.furColor}
          attackType={custom.attackType}
          catClass={catClass}
          equipped={equipped}
          level={level}
          onTileChange={handleTileChange}
          getCurrentTile={handleGetCurrentTile}
          onDayTimeChange={handleDayTimeChange}
          onCollect={handleCollect}
          onOpenShop={handleOpenShop}
          onPawsChange={handlePawsChange}
        />
      </div>

      <HUD3D
        catName={catName}
        tileX={currentTile.x} tileZ={currentTile.z}
        currentType={currentType} tilesVisited={tilesVisited}
        level={level} dayTime={dayTime}
        currency={currency} gear={gear}
        attackType={custom.attackType} catClass={catClass}
        hp={hp} maxHp={100}
        mapMode={mapMode} onCycleMap={cycleMap}
        onGoHome={handleGoHome} onNewGame={handleNewGame} onOpenShop={handleOpenShop}
        onOpenInventory={() => setShowInventory(v => !v)}
        onAttack={handleAttack}
        canShop={canShop}
        isInWater={currentType === "RIVER" || currentType === "SEA"}
      />

      {!anyModalOpen && <MobileControls />}
      <WindEffect />
      {pawsActive && <PawOverlay escapeCount={pawEscCount} />}

      {/* GPS/OSM location prompt — shown only when no real-world map data is loaded */}
      <GpsPrompt />

      {/* mapMode 0 = minimap on, 1 = full GeoMap, 2 = no map */}
      {mapMode === 0 && (
        <Minimap visitedTiles={visitedSnapshot} currentTileX={currentTile.x} currentTileZ={currentTile.z} />
      )}
      {mapMode === 1 && (
        <GeoMap visitedTiles={visitedSnapshot} currentTileX={currentTile.x} currentTileZ={currentTile.z} onClose={cycleMap} />
      )}
      {showInventory && (
        <Inventory currency={currency} gear={gear} equipped={equipped} onClose={() => setShowInventory(false)} onEquip={handleEquip} />
      )}
      {showShop && (
        <Shop currency={currency} gear={gear} onBuy={handleBuy} onClose={() => setShowShop(false)} />
      )}
      {levelUpState && (
        <LevelUpBanner level={levelUpState.level} isTransformOffer={levelUpState.isTransformOffer} onTransform={handleTransform} onDismiss={handleDismissLevelUp} />
      )}

      {/* New Cat confirmation modal — avoids window.confirm which is blocked in cross-origin iframes */}
      {showNewCatConfirm && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 80,
          background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'Nunito',sans-serif",
        }}>
          <div style={{
            background: "linear-gradient(135deg,#1a0808,#2a1010)",
            border: "1px solid rgba(255,80,80,0.3)", borderRadius: 22,
            padding: "28px 30px", color: "#fff", textAlign: "center",
            maxWidth: 320, width: "90vw",
          }}>
            <div style={{ fontSize: 38, marginBottom: 10 }}>🐾</div>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Start a New Cat?</div>
            <div style={{ fontSize: 13, opacity: 0.65, marginBottom: 24, lineHeight: 1.5 }}>
              All your progress, currency, and gear will be permanently deleted.
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button
                onClick={() => setShowNewCatConfirm(false)}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 12,
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)",
                  color: "#fff", fontSize: 14, cursor: "pointer", fontFamily: "'Nunito',sans-serif",
                }}
              >Cancel</button>
              <button
                onClick={() => { clearAll(); window.location.reload(); }}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: 12,
                  background: "rgba(220,50,50,0.35)", border: "1px solid rgba(255,80,80,0.5)",
                  color: "#ffbbbb", fontSize: 14, fontWeight: 700, cursor: "pointer",
                  fontFamily: "'Nunito',sans-serif",
                }}
              >Yes, Reset</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
