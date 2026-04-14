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
import type { CurrencyType } from "@/components/Collectibles";
import {
  loadCat, saveCat, clearAll, loadTiles,
  loadCurrency, saveCurrency, loadGear, saveGear,
  loadEquipped, saveEquipped,
  loadCustomization, saveCustomization,
  type SavedTile, type Currency, type GearSet, type CatCustomization,
} from "@/lib/storage";
import { tileTypeFromCoords, type TileEnvType } from "@/lib/rng";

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

const ATTACK_TYPES = [
  { key: "paw",   label: "🐾 Paw Fighter",  desc: "Quick paw swipe" },
  { key: "fire",  label: "🔥 Fire Mage",     desc: "Flaming fireball" },
  { key: "water", label: "💧 Water Mage",    desc: "Water orb" },
  { key: "earth", label: "🪨 Earth Mage",    desc: "Rock projectile" },
  { key: "wind",  label: "💨 Wind Mage",     desc: "Wind gust" },
] as const;

interface SetupProps { onStart: (name: string, custom: CatCustomization) => void }

function SetupScreen({ onStart }: SetupProps) {
  const saved = loadCustomization();
  const [name, setName]     = useState("");
  const [color, setColor]   = useState(saved?.furColor ?? "#d4956e");
  const [attack, setAttack] = useState<CatCustomization["attackType"]>(saved?.attackType ?? "paw");

  const handleBegin = () => {
    if (!name.trim()) return;
    onStart(name.trim(), { furColor: color, attackType: attack });
  };

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "linear-gradient(135deg,#0d0d1a 0%,#1a0d2e 50%,#0d1a2e 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito',sans-serif", overflowY: "auto",
    }}>
      <div style={{
        background: "rgba(255,255,255,0.05)", borderRadius: 24, padding: "32px 40px",
        maxWidth: 420, width: "90%", textAlign: "center",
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

        <div style={{ marginBottom: 24, textAlign: "left" }}>
          <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, marginBottom: 8, fontWeight: 700 }}>ATTACK STYLE</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {ATTACK_TYPES.map(a => (
              <button key={a.key} onClick={() => setAttack(a.key)} style={{
                padding: "9px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                background: attack === a.key ? "rgba(100,100,255,0.3)" : "rgba(255,255,255,0.06)",
                outline: attack === a.key ? "1px solid rgba(150,150,255,0.7)" : "none",
                color: "#fff", fontFamily: "'Nunito',sans-serif", fontSize: 13, textAlign: "left",
                display: "flex", justifyContent: "space-between",
              }}>
                <span style={{ fontWeight: 700 }}>{a.label}</span>
                <span style={{ opacity: 0.55, fontSize: 11 }}>{a.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ width: 60, height: 60, background: color, borderRadius: "50%", margin: "0 auto 20px", border: "3px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>🐾</div>

        <button
          onClick={handleBegin} disabled={!name.trim()}
          style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: name.trim() ? "linear-gradient(135deg,#7c3aed,#4f46e5)" : "rgba(255,255,255,0.1)", color: name.trim() ? "#fff" : "rgba(255,255,255,0.3)", fontSize: 16, fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed", fontFamily: "'Nunito',sans-serif" }}>
          Begin Adventure
        </button>

        <div style={{ marginTop: 16, color: "rgba(255,255,255,0.3)", fontSize: 11, lineHeight: 1.6 }}>
          W/A/S/D move  •  SPACE jump  •  SHIFT run  •  CTRL sneak<br />
          H Hiss  •  E Attack  •  B Shop  •  M Map  •  Q Inventory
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

export default function App() {
  const [catName, setCatName]   = useState<string | null>(() => loadCat()?.name ?? null);
  const [custom, setCustom]     = useState<CatCustomization | null>(() => loadCustomization());
  const [currentTile, setCurrentTile] = useState({ x: 0, z: 0 });
  const [currentType, setCurrentType] = useState<TileEnvType | null>(null);
  const [tilesVisited, setTilesVisited] = useState(() => Object.keys(loadTiles()).length || 1);
  const [visitedSnapshot, setVisitedSnapshot] = useState<Record<string, SavedTile>>({});

  const [mapMode, setMapMode]     = useState<0 | 1 | 2>(0);
  const [showInventory, setShowInventory] = useState(false);
  const [showShop, setShowShop]   = useState(false);
  const [isTransformed, setIsTransformed] = useState(false);
  const [dayTime, setDayTime]     = useState(8);
  const [currency, setCurrency]   = useState<Currency>(() => loadCurrency());
  const [gear, setGear]           = useState<GearSet>(() => loadGear());
  const [equipped, setEquipped]   = useState<GearSet>(() => loadEquipped());

  // Paw-grab overlay state
  const [pawsActive, setPawsActive]   = useState(false);
  const [pawEscCount, setPawEscCount] = useState(0);

  const level        = getLevel(tilesVisited);
  const prevLevelRef = useRef(level);
  const [levelUpState, setLevelUpState] = useState<{ level: number; isTransformOffer: boolean } | null>(null);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      prevLevelRef.current = level;
      setLevelUpState({ level, isTransformOffer: level >= 10 });
    }
  }, [level]);

  const cycleMap = useCallback(() => {
    setVisitedSnapshot(loadTiles());
    setMapMode(m => ((m + 1) % 3) as 0 | 1 | 2);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.code === "KeyM") cycleMap();
      if (e.code === "KeyQ") setShowInventory(v => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cycleMap]);

  const handleStart = useCallback((name: string, c: CatCustomization) => {
    saveCat({ name }); saveCustomization(c);
    setCatName(name); setCustom(c);
  }, []);

  const handleTileChange     = useCallback(() => setTilesVisited(p => p + 1), []);
  const handleGetCurrentTile = useCallback((tileX: number, tileZ: number) => {
    setCurrentTile({ x: tileX, z: tileZ });
    const saved = loadTiles()[`${tileX}:${tileZ}`];
    setCurrentType(saved?.type ?? tileTypeFromCoords(tileX, tileZ));
  }, []);
  const handleNewGame     = useCallback(() => {
    if (window.confirm("Start a new cat? All progress will be lost.")) { clearAll(); window.location.reload(); }
  }, []);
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
  const isNight = dayTime < 5.5 || dayTime > 20.5;
  const nvFilter = isNight
    ? "brightness(2.0) hue-rotate(98deg) saturate(0.48) contrast(1.1)"
    : "none";

  const canShop = currentType === "MARKET_BAZAAR";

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
        currency={currency} gear={gear} attackType={custom.attackType}
        mapMode={mapMode} onCycleMap={cycleMap}
        onNewGame={handleNewGame} onOpenShop={handleOpenShop}
        onOpenInventory={() => setShowInventory(v => !v)}
        canShop={canShop}
        isInWater={currentType === "RIVER" || currentType === "SEA"}
      />

      {!anyModalOpen && <MobileControls />}

      {pawsActive && <PawOverlay escapeCount={pawEscCount} />}

      {mapMode === 2 && (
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
    </>
  );
}
