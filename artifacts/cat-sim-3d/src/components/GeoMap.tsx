import { useState, useRef, useCallback, useMemo } from "react";
import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import type { SavedTile } from "@/lib/storage";

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
  onClose: () => void;
}

const TILE_PX = 18;
const OSM_ZOOM = 16;
const TILE_SIZE_M = 150;

interface OsmOrigin { lat: number; lon: number; }

function loadOsmOrigin(): OsmOrigin | null {
  try {
    const raw = localStorage.getItem("catSim3d_osmOrigin");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { lat?: number; lon?: number; lng?: number };
    const lat = parsed.lat;
    const lon = parsed.lon ?? parsed.lng;   // backward compat: accept lng key
    if (lat == null || lon == null) return null;
    return { lat, lon };
  } catch { return null; }
}

function latLonToOsmTile(lat: number, lon: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const x = Math.floor(n * (lon + 180) / 360);
  const latRad = lat * Math.PI / 180;
  const y = Math.floor(n * (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2);
  return { x, y };
}

function osmTileNWLatLon(osmX: number, osmY: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const lon = osmX / n * 360 - 180;
  const latRad = Math.atan(Math.sinh(Math.PI * (1 - 2 * osmY / n)));
  return { lat: latRad * 180 / Math.PI, lon };
}

function latLonToGameFrac(lat: number, lon: number, origin: OsmOrigin) {
  const cosLat = Math.cos(origin.lat * Math.PI / 180);
  const metersEast  = (lon - origin.lon) * 111320 * cosLat;
  const metersSouth = (origin.lat - lat) * 111320;
  return { tx: metersEast / TILE_SIZE_M, tz: metersSouth / TILE_SIZE_M };
}

function gameTileToScreen(tx: number, tz: number, minX: number, minZ: number, tpx: number, baseOffX: number, baseOffZ: number) {
  return { left: baseOffX + (tx - minX) * tpx, top: baseOffZ + (tz - minZ) * tpx };
}

interface OsmTileRect { osmX: number; osmY: number; left: number; top: number; w: number; h: number; }

function computeOsmTiles(
  minX: number, maxX: number, minZ: number, maxZ: number,
  tpx: number, baseOffX: number, baseOffZ: number,
  origin: OsmOrigin
): OsmTileRect[] {
  const tileFracCorners = [
    { tx: minX, tz: minZ },
    { tx: maxX + 1, tz: maxZ + 1 },
  ];

  const latLonCorners = tileFracCorners.map(({ tx, tz }) => {
    const cosLat = Math.cos(origin.lat * Math.PI / 180);
    const lon = origin.lon + (tx * TILE_SIZE_M) / (111320 * cosLat);
    const lat = origin.lat - (tz * TILE_SIZE_M) / 111320;
    return { lat, lon };
  });

  const osmNW = latLonToOsmTile(latLonCorners[0].lat, latLonCorners[0].lon, OSM_ZOOM);
  const osmSE = latLonToOsmTile(latLonCorners[1].lat, latLonCorners[1].lon, OSM_ZOOM);

  const rects: OsmTileRect[] = [];
  for (let ox = osmNW.x; ox <= osmSE.x; ox++) {
    for (let oy = osmNW.y; oy <= osmSE.y; oy++) {
      const nw = osmTileNWLatLon(ox, oy, OSM_ZOOM);
      const se = osmTileNWLatLon(ox + 1, oy + 1, OSM_ZOOM);
      const nwFrac = latLonToGameFrac(nw.lat, nw.lon, origin);
      const seFrac = latLonToGameFrac(se.lat, se.lon, origin);
      const nwScreen = gameTileToScreen(nwFrac.tx, nwFrac.tz, minX, minZ, tpx, baseOffX, baseOffZ);
      const seScreen = gameTileToScreen(seFrac.tx, seFrac.tz, minX, minZ, tpx, baseOffX, baseOffZ);
      rects.push({
        osmX: ox, osmY: oy,
        left: nwScreen.left, top: nwScreen.top,
        w: seScreen.left - nwScreen.left,
        h: seScreen.top - nwScreen.top,
      });
    }
  }
  return rects;
}

export function GeoMap({ visitedTiles, currentTileX, currentTileZ, onClose }: Props) {
  const [zoom, setZoom]           = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });

  const osmOrigin = useMemo(() => loadOsmOrigin(), []);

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

  const osmTiles = useMemo(() => {
    if (!osmOrigin) return [];
    return computeOsmTiles(minX, maxX, minZ, maxZ, tpx, baseOffX, baseOffZ, osmOrigin);
  }, [osmOrigin, minX, maxX, minZ, maxZ, tpx, baseOffX, baseOffZ]);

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
          background: isCur ? "rgba(255,255,60,0.55)" : osmOrigin ? `${color}88` : `${color}cc`,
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
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>
              {allKeys.length} tiles explored · M to cycle
              {osmOrigin && <span style={{ marginLeft: 8, color: "#88ddaa" }}>· OSM tiles active</span>}
            </div>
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
            {/* OSM tile underlay */}
            {osmTiles.map(({ osmX, osmY, left, top, w, h }) => (
              <img
                key={`osm-${osmX}-${osmY}`}
                src={`https://tile.openstreetmap.org/${OSM_ZOOM}/${osmX}/${osmY}.png`}
                alt=""
                draggable={false}
                style={{
                  position: "absolute", left, top, width: w, height: h,
                  imageRendering: "pixelated", pointerEvents: "none",
                  opacity: 0.75,
                }}
              />
            ))}
            {/* Biome colour tiles on top */}
            {tiles}
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 11, opacity: 0.55, flexWrap: "wrap" }}>
          <span>🐱 You are here</span>
          <span>🏠 Home (0,0)</span>
          <span>Drag to pan · +/− zoom · M = minimap</span>
          {osmOrigin && <span>© OpenStreetMap contributors</span>}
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
