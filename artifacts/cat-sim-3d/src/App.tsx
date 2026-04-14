import { useState, useCallback } from "react";
import { World3D } from "@/components/World3D";
import { HUD3D } from "@/components/HUD3D";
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
        background: "rgba(255,255,255,0.05)",
        borderRadius: 24,
        padding: "40px 48px",
        maxWidth: 360,
        width: "90%",
        textAlign: "center",
        border: "1px solid rgba(255,255,255,0.1)",
        backdropFilter: "blur(10px)",
      }}>
        <div style={{ fontSize: 64, marginBottom: 8 }}>🐱</div>
        <h1 style={{ color: "#fff", fontSize: 28, fontWeight: 800, margin: "0 0 6px" }}>
          Cat Simulator 3D
        </h1>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14, margin: "0 0 28px" }}>
          Explore a mysterious world. Every tile hides something different.
        </p>

        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name your cat..."
          maxLength={20}
          style={{
            width: "100%",
            padding: "12px 16px",
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.08)",
            color: "#fff",
            fontSize: 16,
            fontFamily: "'Nunito', sans-serif",
            boxSizing: "border-box",
            marginBottom: 16,
            outline: "none",
          }}
          onKeyDown={e => { if (e.key === "Enter" && name.trim()) onStart(name.trim()); }}
        />

        <button
          onClick={() => name.trim() && onStart(name.trim())}
          disabled={!name.trim()}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 12,
            border: "none",
            background: name.trim() ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "rgba(255,255,255,0.1)",
            color: name.trim() ? "#fff" : "rgba(255,255,255,0.3)",
            fontSize: 17,
            fontWeight: 700,
            cursor: name.trim() ? "pointer" : "not-allowed",
            fontFamily: "'Nunito', sans-serif",
          }}
        >
          Begin Adventure
        </button>

        <div style={{ marginTop: 20, color: "rgba(255,255,255,0.35)", fontSize: 12, lineHeight: 1.6 }}>
          W/A/S/D to move  •  SPACE to jump  •  SHIFT to run<br/>
          Explore tiles to reveal what lies beyond the darkness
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

  const handleStart = useCallback((name: string) => {
    saveCat({ name });
    setCatName(name);
  }, []);

  const handleTileChange = useCallback((tileX: number, tileZ: number, type: TileEnvType) => {
    setCurrentType(type);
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

  if (!catName) {
    return <SetupScreen onStart={handleStart} />;
  }

  return (
    <>
      <World3D
        isTransformed={false}
        onTileChange={handleTileChange}
        getCurrentTile={handleGetCurrentTile}
      />
      <HUD3D
        catName={catName}
        tileX={currentTile.x}
        tileZ={currentTile.z}
        currentType={currentType}
        tilesVisited={tilesVisited}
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
    </>
  );
}
