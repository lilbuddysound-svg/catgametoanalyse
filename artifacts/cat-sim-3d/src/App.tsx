import { useState, useCallback, useEffect, useRef } from "react";
import { World3D } from "@/components/World3D";
import { HUD3D, getLevel, LEVEL_THRESHOLDS } from "@/components/HUD3D";
import { MobileControls } from "@/components/MobileControls";
import { Minimap3D } from "@/components/Minimap3D";
import { loadCat, saveCat, clearAll, loadTiles, type SavedTile } from "@/lib/storage";
import { tileTypeFromCoords, TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";

function SetupScreen({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "linear-gradient(135deg, #0d0d1a 0%, #1a0d2e 50%, #0d1a2e 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito', sans-serif",
    }}>
      <div style={{
        background: "rgba(255,255,255,0.05)", borderRadius: 24, padding: "40px 48px",
        maxWidth: 360, width: "90%", textAlign: "center",
        border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)",
      }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>🐱</div>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: "0 0 6px" }}>Cat Simulator 3D</h1>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: "0 0 28px" }}>
          Explore a mysterious world. Every tile hides something different.
        </p>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name your cat..."
          maxLength={20}
          style={{
            width: "100%", padding: "12px 16px", borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.2)", background: "rgba(255,255,255,0.08)",
            color: "#fff", fontSize: 16, fontFamily: "'Nunito', sans-serif",
            boxSizing: "border-box", marginBottom: 16, outline: "none",
          }}
          onKeyDown={e => { if (e.key === "Enter" && name.trim()) onStart(name.trim()); }}
        />
        <button
          onClick={() => name.trim() && onStart(name.trim())}
          disabled={!name.trim()}
          style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: name.trim() ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "rgba(255,255,255,0.1)",
            color: name.trim() ? "#fff" : "rgba(255,255,255,0.3)",
            fontSize: 17, fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed",
            fontFamily: "'Nunito', sans-serif",
          }}
        >
          Begin Adventure
        </button>
        <div style={{ marginTop: 20, color: "rgba(255,255,255,0.35)", fontSize: 12, lineHeight: 1.6 }}>
          W/A/S/D to move  •  SPACE to jump  •  SHIFT to run<br />
          Explore tiles to reveal what lies beyond the darkness
        </div>
      </div>
    </div>
  );
}

interface LevelUpBannerProps {
  level: number;
  isTransformOffer: boolean;
  onTransform: () => void;
  onDismiss: () => void;
}

function LevelUpBanner({ level, isTransformOffer, onTransform, onDismiss }: LevelUpBannerProps) {
  useEffect(() => {
    if (!isTransformOffer) {
      const t = setTimeout(onDismiss, 3200);
      return () => clearTimeout(t);
    }
  }, [isTransformOffer, onDismiss]);

  if (isTransformOffer) {
    return (
      <div style={{
        position: "fixed", inset: 0, zIndex: 60,
        background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Nunito', sans-serif",
      }}>
        <div style={{
          background: "linear-gradient(135deg,#1a0a00,#3a1a00)",
          border: "2px solid #ffaa00",
          borderRadius: 28, padding: "40px 44px", maxWidth: 420, width: "90%",
          textAlign: "center", color: "#fff",
          boxShadow: "0 0 80px rgba(255,150,0,0.4)",
        }}>
          <div style={{ fontSize: 72, marginBottom: 8, filter: "drop-shadow(0 0 16px #ffaa00)" }}>✨🐱✨</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#ffcc44", margin: "0 0 10px" }}>
            10,000 Tiles Explored!
          </h2>
          <p style={{ fontSize: 15, opacity: 0.85, margin: "0 0 10px", lineHeight: 1.6 }}>
            You've wandered the world as a tiny kitten and discovered 10,000 unique places.
          </p>
          <p style={{ fontSize: 14, opacity: 0.7, margin: "0 0 28px", lineHeight: 1.5 }}>
            The world offers you a transformation — grow into a <strong>bigger, glowing kitten</strong> and leave your mark on every tile you touch.
          </p>
          <button onClick={onTransform} style={{
            width: "100%", padding: "14px", borderRadius: 14, border: "none",
            background: "linear-gradient(135deg,#ff6600,#ffcc00)",
            color: "#1a0000", fontSize: 17, fontWeight: 800, cursor: "pointer",
            fontFamily: "'Nunito', sans-serif", marginBottom: 12,
            boxShadow: "0 4px 24px rgba(255,150,0,0.5)",
          }}>
            ✨ Transform into a Bigger Kitten
          </button>
          <button onClick={onDismiss} style={{
            width: "100%", padding: "10px", borderRadius: 14, border: "none",
            background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)",
            fontSize: 13, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
          }}>
            Stay as tiny kitten
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      position: "fixed", top: 80, left: "50%", transform: "translateX(-50%)",
      zIndex: 60, pointerEvents: "none",
      animation: "fadeSlideIn 0.4s ease",
    }}>
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
      <div style={{
        background: "linear-gradient(135deg, #1a3060, #3060c0)",
        border: "2px solid #88aaff",
        borderRadius: 20, padding: "18px 32px", textAlign: "center",
        color: "#fff", fontFamily: "'Nunito', sans-serif",
        boxShadow: "0 4px 32px rgba(80,120,255,0.5)",
        backdropFilter: "blur(8px)",
      }}>
        <div style={{ fontSize: 28, marginBottom: 4 }}>⬆️</div>
        <div style={{ fontWeight: 800, fontSize: 20, color: "#aaddff" }}>Level {level}!</div>
        <div style={{ fontSize: 13, opacity: 0.75, marginTop: 4 }}>
          {level < 10 ? `Next level at ${LEVEL_THRESHOLDS[level].toLocaleString()} tiles` : "Maximum level reached!"}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [catName, setCatName] = useState<string | null>(() => loadCat()?.name ?? null);
  const [currentTile, setCurrentTile] = useState({ x: 0, z: 0 });
  const [currentType, setCurrentType] = useState<TileEnvType | null>(null);
  const [tilesVisited, setTilesVisited] = useState(() => Object.keys(loadTiles()).length || 1);
  const [showMap, setShowMap] = useState(false);
  const [visitedSnapshot, setVisitedSnapshot] = useState<Record<string, SavedTile>>({});
  const [isTransformed, setIsTransformed] = useState(false);

  const level = getLevel(tilesVisited);
  const prevLevelRef = useRef(level);
  const [levelUpState, setLevelUpState] = useState<{ level: number; isTransformOffer: boolean } | null>(null);

  useEffect(() => {
    if (level > prevLevelRef.current) {
      prevLevelRef.current = level;
      setLevelUpState({
        level,
        isTransformOffer: level >= 10,
      });
    }
  }, [level]);

  const handleStart = useCallback((name: string) => {
    saveCat({ name });
    setCatName(name);
  }, []);

  const handleTileChange = useCallback((_tileX: number, _tileZ: number, _type: TileEnvType) => {
    setTilesVisited(prev => prev + 1);
  }, []);

  const handleGetCurrentTile = useCallback((tileX: number, tileZ: number) => {
    setCurrentTile({ x: tileX, z: tileZ });
    const saved = loadTiles()[`${tileX}:${tileZ}`];
    setCurrentType(saved?.type ?? tileTypeFromCoords(tileX, tileZ));
  }, []);

  const handleShowMap = useCallback(() => {
    setVisitedSnapshot(loadTiles());
    setShowMap(true);
  }, []);

  const handleNewGame = useCallback(() => {
    if (window.confirm("Start a new cat? All progress will be lost.")) {
      clearAll();
      window.location.reload();
    }
  }, []);

  const handleTransform = useCallback(() => {
    setIsTransformed(true);
    setLevelUpState(null);
  }, []);

  const handleDismissLevelUp = useCallback(() => {
    setLevelUpState(null);
  }, []);

  if (!catName) {
    return <SetupScreen onStart={handleStart} />;
  }

  return (
    <>
      <World3D
        isTransformed={isTransformed}
        onTileChange={handleTileChange}
        getCurrentTile={handleGetCurrentTile}
      />
      <HUD3D
        catName={catName}
        tileX={currentTile.x}
        tileZ={currentTile.z}
        currentType={currentType}
        tilesVisited={tilesVisited}
        level={level}
        onShowMap={handleShowMap}
        onNewGame={handleNewGame}
      />
      <MobileControls />
      {showMap && (
        <Minimap3D
          visitedTiles={visitedSnapshot}
          currentTileX={currentTile.x}
          currentTileZ={currentTile.z}
          onClose={() => setShowMap(false)}
        />
      )}
      {levelUpState && (
        <LevelUpBanner
          level={levelUpState.level}
          isTransformOffer={levelUpState.isTransformOffer}
          onTransform={handleTransform}
          onDismiss={handleDismissLevelUp}
        />
      )}
    </>
  );
}
