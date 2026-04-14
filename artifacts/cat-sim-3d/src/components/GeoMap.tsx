import { useState, useEffect, useRef, useCallback } from "react";
import { TILE_ENV_TYPES, type TileEnvType } from "@/lib/rng";
import { loadGpsOrigin, saveGpsOrigin, type GpsOrigin } from "@/lib/storage";
import type { SavedTile } from "@/lib/storage";

const GAME_TILE_M = 50;

function latLonToGlobalPx(lat: number, lon: number, zoom: number) {
  const n = 2 ** zoom;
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
  const lat1 = origin.lat;
  const lat2 = origin.lat - GAME_TILE_M / mPerDegLat;
  const lon1 = origin.lon;
  const lon2 = origin.lon + GAME_TILE_M / mPerDegLon;
  const p1 = latLonToGlobalPx(lat1, lon1, zoom);
  const p2 = latLonToGlobalPx(lat2, lon2, zoom);
  return { w: Math.abs(p2.px - p1.px), h: Math.abs(p2.py - p1.py) };
}

interface OsmTile {
  osmX: number;
  osmY: number;
  pixelLeft: number;
  pixelTop: number;
}

interface GameTileOverlay {
  key: string;
  tx: number;
  tz: number;
  left: number;
  top: number;
  w: number;
  h: number;
  color: string;
  label: string;
  isCurrent: boolean;
  isHome: boolean;
}

interface Props {
  visitedTiles: Record<string, SavedTile>;
  currentTileX: number;
  currentTileZ: number;
  onClose: () => void;
}

export function GeoMap({ visitedTiles, currentTileX, currentTileZ, onClose }: Props) {
  const [origin, setOrigin] = useState<GpsOrigin | null>(loadGpsOrigin);
  const [zoom, setZoom] = useState(17);
  const [gettingGps, setGettingGps] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");
  const [showSetup, setShowSetup] = useState(!loadGpsOrigin());
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStart = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const mapRef = useRef<HTMLDivElement>(null);

  const MAP_W = Math.min(window.innerWidth - 48, 700);
  const MAP_H = Math.min(window.innerHeight - 200, 520);

  const handleUseGps = useCallback(() => {
    if (!navigator.geolocation) return;
    setGettingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gps: GpsOrigin = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: "Your Location",
        };
        saveGpsOrigin(gps);
        setOrigin(gps);
        setShowSetup(false);
        setPanOffset({ x: 0, y: 0 });
        setGettingGps(false);
      },
      () => {
        setGettingGps(false);
        alert("Could not get your location. Try entering coordinates manually.");
      },
      { timeout: 10000 }
    );
  }, []);

  const handleManualSet = useCallback(() => {
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (isNaN(lat) || isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      alert("Enter valid latitude (-90 to 90) and longitude (-180 to 180).");
      return;
    }
    const gps: GpsOrigin = { lat, lon, label: "Custom" };
    saveGpsOrigin(gps);
    setOrigin(gps);
    setShowSetup(false);
    setPanOffset({ x: 0, y: 0 });
  }, [manualLat, manualLon]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    setIsPanning(true);
    panStart.current = { mx: e.clientX, my: e.clientY, ox: panOffset.x, oy: panOffset.y };
  }, [panOffset]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    setPanOffset({
      x: panStart.current.ox + e.clientX - panStart.current.mx,
      y: panStart.current.oy + e.clientY - panStart.current.my,
    });
  }, [isPanning]);

  const onMouseUp = useCallback(() => setIsPanning(false), []);

  if (!origin) {
    return <SetupPanel onUseGps={handleUseGps} gettingGps={gettingGps} onClose={onClose}
      manualLat={manualLat} manualLon={manualLon}
      setManualLat={setManualLat} setManualLon={setManualLon}
      onManualSet={handleManualSet} />;
  }

  const centerTile = { tx: currentTileX, tz: currentTileZ };
  const centerLL = gameTileOriginLatLon(centerTile.tx + 0.5, centerTile.tz + 0.5, origin);
  const centerPx = latLonToGlobalPx(centerLL.lat, centerLL.lon, zoom);
  const viewCenterX = centerPx.px + panOffset.x;
  const viewCenterY = centerPx.py + panOffset.y;
  const viewLeft = viewCenterX - MAP_W / 2;
  const viewTop = viewCenterY - MAP_H / 2;

  const tileSz = gameTileSizePx(origin, zoom);

  const osmMinX = Math.floor(viewLeft / 256);
  const osmMaxX = Math.ceil((viewLeft + MAP_W) / 256);
  const osmMinY = Math.floor(viewTop / 256);
  const osmMaxY = Math.ceil((viewTop + MAP_H) / 256);
  const maxOsmCoord = 2 ** zoom - 1;

  const osmTiles: OsmTile[] = [];
  for (let ox = osmMinX; ox <= osmMaxX; ox++) {
    for (let oy = osmMinY; oy <= osmMaxY; oy++) {
      if (ox < 0 || oy < 0 || ox > maxOsmCoord || oy > maxOsmCoord) continue;
      osmTiles.push({
        osmX: ox, osmY: oy,
        pixelLeft: ox * 256 - viewLeft,
        pixelTop: oy * 256 - viewTop,
      });
    }
  }

  const gameOverlays: GameTileOverlay[] = [];
  const allKeys = Object.keys(visitedTiles);
  if (allKeys.length > 0) {
    const coords = allKeys.map(k => {
      const [x, z] = k.split(":").map(Number);
      return { x, z };
    });
    const minX = Math.min(...coords.map(c => c.x)) - 2;
    const maxX = Math.max(...coords.map(c => c.x)) + 2;
    const minZ = Math.min(...coords.map(c => c.z)) - 2;
    const maxZ = Math.max(...coords.map(c => c.z)) + 2;

    for (let tx = minX; tx <= maxX; tx++) {
      for (let tz = minZ; tz <= maxZ; tz++) {
        const key = `${tx}:${tz}`;
        const tile = visitedTiles[key];
        const tileLL = gameTileOriginLatLon(tx, tz, origin);
        const tilePx = latLonToGlobalPx(tileLL.lat, tileLL.lon, zoom);
        const left = tilePx.px - viewLeft;
        const top = tilePx.py - viewTop;
        const isCurrent = tx === currentTileX && tz === currentTileZ;
        const isHome = tx === 0 && tz === 0;
        if (tile || isCurrent || isHome) {
          gameOverlays.push({
            key, tx, tz, left, top,
            w: tileSz.w, h: tileSz.h,
            color: tile ? (TILE_ENV_TYPES[tile.type]?.groundColor ?? "#444") : "#444",
            label: tile ? TILE_ENV_TYPES[tile.type]?.label : "Unexplored",
            isCurrent, isHome,
          });
        }
      }
    }
  } else {
    const tileLL = gameTileOriginLatLon(0, 0, origin);
    const tilePx = latLonToGlobalPx(tileLL.lat, tileLL.lon, zoom);
    gameOverlays.push({
      key: "0:0", tx: 0, tz: 0,
      left: tilePx.px - viewLeft, top: tilePx.py - viewTop,
      w: tileSz.w, h: tileSz.h,
      color: "#7ec850", label: "Home Plains",
      isCurrent: true, isHome: true,
    });
  }

  const mPerTile = GAME_TILE_M;
  const totalTilesEarth = Math.round((40075000 / mPerTile) * (40075000 / mPerTile));

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.88)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(8px)",
      fontFamily: "'Nunito', sans-serif",
    }}>
      <div style={{
        background: "#111", borderRadius: 20,
        padding: "16px 20px", color: "#fff",
        width: MAP_W + 40, maxWidth: "98vw",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>🌍 World Map</h2>
            <div style={{ fontSize: 11, opacity: 0.55, marginTop: 2 }}>
              Origin: {origin.lat.toFixed(5)}, {origin.lon.toFixed(5)}
              {origin.label && ` · ${origin.label}`}
              &nbsp;·&nbsp; Each tile = 50m × 50m real world
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setZoom(z => Math.min(z + 1, 19))} style={smallBtn}>+</button>
            <span style={{ fontSize: 12, opacity: 0.6 }}>z{zoom}</span>
            <button onClick={() => setZoom(z => Math.max(z - 1, 14))} style={smallBtn}>−</button>
            <button onClick={() => { setShowSetup(true); setOrigin(null); }} style={smallBtn}>📍 Relocate</button>
            <button onClick={() => setPanOffset({ x: 0, y: 0 })} style={smallBtn}>⌖</button>
            <button onClick={onClose} style={{ ...smallBtn, background: "#3a1a1a" }}>✕ Close</button>
          </div>
        </div>

        <div
          ref={mapRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          style={{
            position: "relative", width: MAP_W, height: MAP_H,
            overflow: "hidden", borderRadius: 12,
            cursor: isPanning ? "grabbing" : "grab",
            background: "#1a2030", border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {osmTiles.map(t => (
            <img
              key={`${t.osmX}-${t.osmY}`}
              src={`https://tile.openstreetmap.org/${zoom}/${t.osmX}/${t.osmY}.png`}
              style={{
                position: "absolute", left: t.pixelLeft, top: t.pixelTop,
                width: 256, height: 256,
                imageRendering: "pixelated",
                opacity: 0.85,
              }}
              draggable={false}
              crossOrigin="anonymous"
              alt=""
            />
          ))}

          {gameOverlays.map(o => (
            <div
              key={o.key}
              title={`(${o.tx}, ${o.tz}) ${o.label}`}
              style={{
                position: "absolute",
                left: o.left, top: o.top,
                width: Math.max(o.w, 4), height: Math.max(o.h, 4),
                background: o.isCurrent
                  ? "rgba(255,255,80,0.45)"
                  : `${o.color}99`,
                border: o.isCurrent
                  ? "2px solid #ffff00"
                  : o.isHome
                  ? "2px solid #88ff88"
                  : "1px solid rgba(255,255,255,0.3)",
                borderRadius: 2,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: Math.min(o.w * 0.6, 16),
                overflow: "hidden",
                boxSizing: "border-box",
              }}
            >
              {o.isCurrent && "🐱"}
              {!o.isCurrent && o.isHome && "🏠"}
            </div>
          ))}

          <div style={{
            position: "absolute", bottom: 4, left: 6,
            fontSize: 9, color: "rgba(255,255,255,0.5)",
            background: "rgba(0,0,0,0.5)", padding: "2px 5px", borderRadius: 4,
          }}>
            © OpenStreetMap contributors
          </div>
          <div style={{
            position: "absolute", bottom: 4, right: 6,
            fontSize: 9, color: "rgba(255,255,255,0.55)",
            background: "rgba(0,0,0,0.5)", padding: "2px 5px", borderRadius: 4,
          }}>
            Drag to pan
          </div>
        </div>

        <div style={{ display: "flex", gap: 20, marginTop: 10, fontSize: 11, opacity: 0.65, flexWrap: "wrap" }}>
          <span>🟡 You are here</span>
          <span>🏠 Home tile (0,0)</span>
          <span>{Object.keys(visitedTiles).length} tiles explored</span>
          <span>50m/tile · ~{(40075000 / 50).toLocaleString()} tiles around Earth</span>
        </div>
      </div>
    </div>
  );
}

interface SetupProps {
  onUseGps: () => void;
  gettingGps: boolean;
  onClose: () => void;
  manualLat: string;
  manualLon: string;
  setManualLat: (v: string) => void;
  setManualLon: (v: string) => void;
  onManualSet: () => void;
}

function SetupPanel({ onUseGps, gettingGps, onClose, manualLat, manualLon, setManualLat, setManualLon, onManualSet }: SetupProps) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.88)",
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(8px)",
      fontFamily: "'Nunito', sans-serif",
    }}>
      <div style={{
        background: "#1a1a2a", borderRadius: 20, padding: 32,
        maxWidth: 420, width: "90%", color: "#fff",
        border: "1px solid rgba(255,255,255,0.12)",
      }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 22 }}>🌍 Real World Map</h2>
        <p style={{ opacity: 0.7, margin: "0 0 24px", fontSize: 14, lineHeight: 1.6 }}>
          Set your real-world location to anchor the game map. Each tile will represent
          a <strong>50m × 50m</strong> area of the actual Earth. You can walk or run
          between tiles in real life!
        </p>

        <div style={{ marginBottom: 16, padding: 14, background: "rgba(255,255,255,0.05)", borderRadius: 12, fontSize: 12, opacity: 0.75 }}>
          📐 Scale: 1 tile = 50m × 50m real world<br />
          🌏 ~801,000 tiles across Earth's equator<br />
          💾 Only visited tiles are stored (no memory waste)<br />
          🗺️ Uses OpenStreetMap — completely free, no API key
        </div>

        <button
          onClick={onUseGps}
          disabled={gettingGps}
          style={{
            width: "100%", padding: "13px", marginBottom: 12,
            background: "linear-gradient(135deg, #1a5c3a, #2a8c5a)",
            border: "none", borderRadius: 12, color: "#fff",
            fontSize: 15, fontWeight: 700, cursor: "pointer",
            fontFamily: "'Nunito', sans-serif",
          }}
        >
          {gettingGps ? "Getting your location..." : "📍 Use My Real Location"}
        </button>

        <div style={{ fontSize: 12, opacity: 0.5, textAlign: "center", marginBottom: 12 }}>or enter coordinates manually</div>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            value={manualLat} onChange={e => setManualLat(e.target.value)}
            placeholder="Latitude (e.g. 48.8566)"
            style={inputStyle}
          />
          <input
            value={manualLon} onChange={e => setManualLon(e.target.value)}
            placeholder="Longitude (e.g. 2.3522)"
            style={inputStyle}
          />
        </div>

        <button onClick={onManualSet} style={{
          width: "100%", padding: "11px",
          background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 12, color: "#fff", fontSize: 14, cursor: "pointer",
          fontFamily: "'Nunito', sans-serif", marginBottom: 12,
        }}>
          Set Custom Location
        </button>

        <button onClick={onClose} style={{
          width: "100%", padding: "9px",
          background: "transparent", border: "none",
          color: "rgba(255,255,255,0.4)", fontSize: 13, cursor: "pointer",
          fontFamily: "'Nunito', sans-serif",
        }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

const smallBtn: React.CSSProperties = {
  background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 8, color: "#fff", padding: "5px 10px", fontSize: 12,
  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
};

const inputStyle: React.CSSProperties = {
  flex: 1, padding: "9px 12px",
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: 10, color: "#fff", fontSize: 13,
  fontFamily: "'Nunito', sans-serif", outline: "none",
};
