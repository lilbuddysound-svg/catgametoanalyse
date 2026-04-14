import { useState, useRef, useCallback } from "react";
import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import type { SavedTile } from "@/lib/storage";

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
  onClose: () => void;
}

const TILE_PX = 18;

export function GeoMap({ visitedTiles, currentTileX, currentTileZ, onClose }: Props) {
  const [zoom, setZoom]         = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });

  const tpx = TILE_PX * zoom;

  const allKeys = Object.keys(visitedTiles);
  const coords  = allKeys.map(k => { const [x, z] = k.split(":").map(Number); return { x, z }; });
  const minX = coords.length ? Math.min(...coords.map(c => c.x)) - 3 : -5;
  const maxX = coords.length ? Math.max(...coords.map(c => c.x)) + 3 : 5;
  const minZ = coords.length ? Math.min(...coords.map(c => c.z)) - 3 : -5;
  const maxZ = coords.length ? Math.max(...coords.map(c => c.z)) + 3 : 5;

  const MAP_W = Math.min(window.innerWidth - 48, 720);
  const MAP_H = Math.min(window.innerHeight - 180, 520);

  const gridW = (maxX - minX + 1) * tpx;
  const gridH = (maxZ - minZ + 1) * tpx;

  const centerX = ((currentTileX - minX) * tpx) + tpx / 2;
  const centerZ = ((currentTileZ - minZ) * tpx) + tpx / 2;
  const baseOffX = MAP_W / 2 - centerX + panOffset.x;
  const baseOffZ = MAP_H / 2 - centerZ + panOffset.y;

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setIsPanning(true);
    panStart.current.mx = e.clientX; panStart.current.my = e.clientY;
    panStart.current.ox = panOffset.x; panStart.current.oy = panOffset.y;
  }, [panOffset, panStart]);
  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPanOffset({ x: panStart.current.ox + e.clientX - panStart.current.mx, y: panStart.current.oy + e.clientY - panStart.current.my });
  }, [isPanning, panStart]);
  const onMouseUp = useCallback(() => setIsPanning(false), []);

  const tiles: React.ReactElement[] = [];
  for (let tx = minX; tx <= maxX; tx++) {
    for (let tz = minZ; tz <= maxZ; tz++) {
      const key      = `${tx}:${tz}`;
      const tile     = visitedTiles[key];
      const isCur    = tx === currentTileX && tz === currentTileZ;
      const isHome   = tx === 0 && tz === 0;
      if (!tile && !isCur && !isHome) continue;
      const color    = tile ? (TILE_ENV_TYPES[tile.type as TileEnvType]?.groundColor ?? "#445566") : "#334455";
      const left     = baseOffX + (tx - minX) * tpx;
      const top      = baseOffZ + (tz - minZ) * tpx;
      tiles.push(
        <div key={key} title={`(${tx},${tz})${tile ? ` — ${tile.type}` : ""}`} style={{
          position: "absolute", left, top, width: tpx - 1, height: tpx - 1,
          background: isCur ? "rgba(255,255,60,0.6)" : `${color}cc`,
          border: isCur ? "2px solid #ffff44" : isHome ? "2px solid #88ff88" : "1px solid rgba(255,255,255,0.18)",
          borderRadius: 2, boxSizing: "border-box",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: Math.max(tpx * 0.55, 6),
        }}>
          {isCur ? "🐱" : isHome ? "🏠" : ""}
        </div>
      );
    }
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.9)", backdropFilter: "blur(8px)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito',sans-serif",
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: "#0d1117", borderRadius: 20, padding: "16px 20px", color: "#fff", width: MAP_W + 40, maxWidth: "98vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>🗺 World Map</h2>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>{allKeys.length} tiles explored · M to cycle</div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setZoom(z => Math.min(z + 0.5, 4))}  style={sb}>+</button>
            <button onClick={() => setZoom(z => Math.max(z - 0.5, 0.5))} style={sb}>−</button>
            <button onClick={() => setPanOffset({ x: 0, y: 0 })} style={sb}>⌖</button>
            <button onClick={onClose} style={{ ...sb, background: "#3a1a1a" }}>✕</button>
          </div>
        </div>

        <div
          onMouseDown={onMouseDown} onMouseMove={onMouseMove}
          onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
          style={{
            position: "relative", width: MAP_W, height: MAP_H, overflow: "hidden",
            borderRadius: 12, cursor: isPanning ? "grabbing" : "grab",
            background: "#0a1020", border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: gridW, height: gridH }}>
            {tiles}
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 11, opacity: 0.55, flexWrap: "wrap" }}>
          <span>🐱 You are here</span>
          <span>🏠 Home (0,0)</span>
          <span>Drag to pan · +/− zoom · M = minimap</span>
        </div>
      </div>
    </div>
  );
}

const sb: React.CSSProperties = {
  background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 8, color: "#fff", padding: "5px 10px", fontSize: 12,
  cursor: "pointer", fontFamily: "'Nunito',sans-serif",
};
