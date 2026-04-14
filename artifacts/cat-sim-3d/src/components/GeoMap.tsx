import { useState, useEffect, useRef, useCallback } from "react";
import { TILE_ENV_TYPES, TILE_SIZE, type TileEnvType } from "@/lib/rng";
import { saveGpsOrigin, type GpsOrigin } from "@/lib/storage";
import { fetchOSMTileMap, saveOSMCache, loadOSMCache } from "@/lib/osm";
import type { SavedTile } from "@/lib/storage";

const GAME_TILE_M = TILE_SIZE;

function latLonToGlobalPx(lat: number, lon: number, zoom: number) {
  const n  = 2 ** zoom;
  const px = (n * (lon + 180)) / 360 * 256;
  const latR = (lat * Math.PI) / 180;
  const py = ((1 - Math.log(Math.tan(latR) + 1 / Math.cos(latR)) / Math.PI) / 2) * n * 256;
  return { px, py };
}

function gameTileOriginLatLon(tx: number, tz: number, origin: GpsOrigin) {
  const mPerDegLat = 111320;
  const mPerDegLon = 111320 * Math.cos((origin.lat * Math.PI) / 180);
  return {
    lat: origin.lat - tz * GAME_TILE_M / mPerDegLat,
    lon: origin.lon + tx * GAME_TILE_M / mPerDegLon,
  };
}

function gameTileSizePx(origin: GpsOrigin, zoom: number) {
  const mPerDegLat = 111320;
  const mPerDegLon = 111320 * Math.cos((origin.lat * Math.PI) / 180);
  const p1 = latLonToGlobalPx(origin.lat, origin.lon, zoom);
  const p2 = latLonToGlobalPx(
    origin.lat - GAME_TILE_M / mPerDegLat,
    origin.lon + GAME_TILE_M / mPerDegLon,
    zoom,
  );
  return { w: Math.abs(p2.px - p1.px), h: Math.abs(p2.py - p1.py) };
}

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
  onClose: () => void;
}

type OsmStatus = "idle" | "loading" | "done" | "error";

export function GeoMap({ visitedTiles, currentTileX, currentTileZ, onClose }: Props) {
  const [origin, setOrigin]     = useState<GpsOrigin | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"requesting" | "denied" | "ready">("requesting");
  const [osmStatus, setOsmStatus] = useState<OsmStatus>("idle");
  const [osmTileCount, setOsmTileCount] = useState(0);
  const [zoom, setZoom]         = useState(16);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });

  const MAP_W = Math.min(window.innerWidth - 48, 700);
  const MAP_H = Math.min(window.innerHeight - 200, 520);

  const triggerOSMFetch = useCallback(async (gps: GpsOrigin) => {
    const cached = loadOSMCache();
    if (cached) {
      setOsmStatus("done");
      setOsmTileCount(cached.map.size);
      return;
    }
    setOsmStatus("loading");
    try {
      const map = await fetchOSMTileMap(gps);
      saveOSMCache(map, gps);
      setOsmStatus("done");
      setOsmTileCount(map.size);
    } catch {
      setOsmStatus("error");
    }
  }, []);

  const requestGps = useCallback(() => {
    setGpsStatus("requesting");
    if (!navigator.geolocation) { setGpsStatus("denied"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gps: GpsOrigin = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        saveGpsOrigin(gps);
        setOrigin(gps);
        setGpsStatus("ready");
        setPanOffset({ x: 0, y: 0 });
        triggerOSMFetch(gps);
      },
      () => setGpsStatus("denied"),
      { timeout: 12000, enableHighAccuracy: true },
    );
  }, [triggerOSMFetch]);

  useEffect(() => { requestGps(); }, [requestGps]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setIsPanning(true);
    panStart.current = { mx: e.clientX, my: e.clientY, ox: panOffset.x, oy: panOffset.y };
  }, [panOffset]);
  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPanOffset({ x: panStart.current.ox + e.clientX - panStart.current.mx, y: panStart.current.oy + e.clientY - panStart.current.my });
  }, [isPanning]);
  const onMouseUp   = useCallback(() => setIsPanning(false), []);

  const container: React.CSSProperties = {
    position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.88)",
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    backdropFilter: "blur(8px)", fontFamily: "'Nunito', sans-serif",
  };

  if (gpsStatus === "requesting") {
    return (
      <div style={container}>
        <div style={{ color: "#fff", textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📍</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Locating you...</div>
          <div style={{ fontSize: 13, opacity: 0.6, marginBottom: 24 }}>Allow location access in your browser</div>
          <button onClick={onClose} style={closeBtnStyle}>Cancel</button>
        </div>
      </div>
    );
  }

  if (gpsStatus === "denied") {
    return (
      <div style={container}>
        <div style={{ color: "#fff", textAlign: "center", maxWidth: 340 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Location Access Required</div>
          <div style={{ fontSize: 13, opacity: 0.65, marginBottom: 24, lineHeight: 1.6 }}>
            The world map needs your real location to anchor tiles to the real world.
          </div>
          <button onClick={requestGps} style={{ ...closeBtnStyle, background: "#1a4a2a", marginBottom: 10 }}>Try Again</button>
          <br />
          <button onClick={onClose} style={closeBtnStyle}>Close</button>
        </div>
      </div>
    );
  }

  if (!origin) return null;

  const centerLL  = gameTileOriginLatLon(currentTileX + 0.5, currentTileZ + 0.5, origin);
  const centerPx  = latLonToGlobalPx(centerLL.lat, centerLL.lon, zoom);
  const viewCenterX = centerPx.px + panOffset.x;
  const viewCenterY = centerPx.py + panOffset.y;
  const viewLeft  = viewCenterX - MAP_W / 2;
  const viewTop   = viewCenterY - MAP_H / 2;
  const tileSz    = gameTileSizePx(origin, zoom);

  const osmMinX = Math.floor(viewLeft / 256), osmMaxX = Math.ceil((viewLeft + MAP_W) / 256);
  const osmMinY = Math.floor(viewTop  / 256), osmMaxY = Math.ceil((viewTop  + MAP_H) / 256);
  const maxOSM  = 2 ** zoom - 1;

  const osmTiles = [];
  for (let ox = osmMinX; ox <= osmMaxX; ox++) {
    for (let oy = osmMinY; oy <= osmMaxY; oy++) {
      if (ox < 0 || oy < 0 || ox > maxOSM || oy > maxOSM) continue;
      osmTiles.push({ osmX: ox, osmY: oy, left: ox * 256 - viewLeft, top: oy * 256 - viewTop });
    }
  }

  const allKeys   = Object.keys(visitedTiles);
  const coords    = allKeys.map(k => { const [x, z] = k.split(":").map(Number); return { x, z }; });
  const minX = coords.length ? Math.min(...coords.map(c => c.x)) - 2 : -2;
  const maxX = coords.length ? Math.max(...coords.map(c => c.x)) + 2 : 2;
  const minZ = coords.length ? Math.min(...coords.map(c => c.z)) - 2 : -2;
  const maxZ = coords.length ? Math.max(...coords.map(c => c.z)) + 2 : 2;

  const overlays = [];
  for (let tx = minX; tx <= maxX; tx++) {
    for (let tz = minZ; tz <= maxZ; tz++) {
      const key = `${tx}:${tz}`;
      const tile = visitedTiles[key];
      const isCurrent = tx === currentTileX && tz === currentTileZ;
      const isHome    = tx === 0 && tz === 0;
      if (!tile && !isCurrent && !isHome) continue;
      const tileLL = gameTileOriginLatLon(tx, tz, origin);
      const tilePx = latLonToGlobalPx(tileLL.lat, tileLL.lon, zoom);
      overlays.push({
        key, tx, tz,
        left: tilePx.px - viewLeft, top: tilePx.py - viewTop,
        w: tileSz.w, h: tileSz.h,
        color: tile ? (TILE_ENV_TYPES[tile.type as TileEnvType]?.groundColor ?? "#444") : "#444",
        isCurrent, isHome,
      });
    }
  }

  const osmStatusBadge = {
    idle:    null,
    loading: { label: "🌍 Mapping your area…", color: "#2050a0" },
    done:    { label: `🗺 ${osmTileCount} real tiles mapped`, color: "#205a20" },
    error:   { label: "⚠️ Map data unavailable", color: "#602020" },
  }[osmStatus];

  return (
    <div style={container}>
      <div style={{ background: "#111", borderRadius: 20, padding: "16px 20px", color: "#fff", width: MAP_W + 40, maxWidth: "98vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>🌍 World Map</h2>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>
              {origin.lat.toFixed(5)}, {origin.lon.toFixed(5)} · 1 tile ≈ {GAME_TILE_M}m
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setZoom(z => Math.min(z + 1, 19))} style={smallBtn}>+</button>
            <span style={{ fontSize: 11, opacity: 0.55 }}>z{zoom}</span>
            <button onClick={() => setZoom(z => Math.max(z - 1, 13))} style={smallBtn}>−</button>
            <button onClick={() => setPanOffset({ x: 0, y: 0 })} style={smallBtn}>⌖</button>
            <button onClick={onClose} style={{ ...smallBtn, background: "#3a1a1a" }}>✕</button>
          </div>
        </div>

        {osmStatusBadge && (
          <div style={{
            background: osmStatusBadge.color, borderRadius: 8, padding: "5px 12px",
            fontSize: 12, marginBottom: 10, display: "inline-block",
          }}>
            {osmStatusBadge.label}
          </div>
        )}

        <div
          onMouseDown={onMouseDown} onMouseMove={onMouseMove}
          onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
          style={{
            position: "relative", width: MAP_W, height: MAP_H, overflow: "hidden",
            borderRadius: 12, cursor: isPanning ? "grabbing" : "grab",
            background: "#1a2030", border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {osmTiles.map(t => (
            <img key={`${t.osmX}-${t.osmY}`}
              src={`https://tile.openstreetmap.org/${zoom}/${t.osmX}/${t.osmY}.png`}
              style={{ position: "absolute", left: t.left, top: t.top, width: 256, height: 256, opacity: 0.85 }}
              draggable={false} crossOrigin="anonymous" alt="" />
          ))}

          {overlays.map(o => (
            <div key={o.key} title={`(${o.tx}, ${o.tz})`}
              style={{
                position: "absolute", left: o.left, top: o.top,
                width: Math.max(o.w, 4), height: Math.max(o.h, 4),
                background: o.isCurrent ? "rgba(255,255,80,0.5)" : `${o.color}99`,
                border: o.isCurrent ? "2px solid #ffff00" : o.isHome ? "2px solid #88ff88" : "1px solid rgba(255,255,255,0.3)",
                borderRadius: 2, boxSizing: "border-box",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
              }}>
              {o.isCurrent && "🐱"}
              {!o.isCurrent && o.isHome && "🏠"}
            </div>
          ))}

          <div style={{ position: "absolute", bottom: 4, left: 6, fontSize: 9, color: "rgba(255,255,255,0.45)", background: "rgba(0,0,0,0.5)", padding: "2px 5px", borderRadius: 4 }}>
            © OpenStreetMap contributors
          </div>
          <div style={{ position: "absolute", bottom: 4, right: 6, fontSize: 9, color: "rgba(255,255,255,0.45)", background: "rgba(0,0,0,0.5)", padding: "2px 5px", borderRadius: 4 }}>
            Drag to pan
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 11, opacity: 0.6, flexWrap: "wrap" }}>
          <span>🟡 You are here</span>
          <span>🏠 Home (0,0)</span>
          <span>{allKeys.length} tiles explored</span>
          {osmStatus === "loading" && <span style={{ color: "#88aaff" }}>⟳ Reading real-world map…</span>}
          {osmStatus === "done"    && <span style={{ color: "#88ff88" }}>🌍 Real-world terrain active</span>}
        </div>
      </div>
    </div>
  );
}

const smallBtn: React.CSSProperties = {
  background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 8, color: "#fff", padding: "5px 10px", fontSize: 12,
  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
};
const closeBtnStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 12, color: "#fff", padding: "10px 24px", fontSize: 14,
  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
};
