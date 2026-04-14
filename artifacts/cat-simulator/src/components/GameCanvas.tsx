import { useRef, useEffect, useCallback } from "react";
import { TILE_PX, getBiomeForGrid } from "@/lib/game-engine";
import { renderTile, renderCat, renderMinimap } from "@/lib/renderer";
import type { GameState } from "@/lib/game-engine";

interface GameCanvasProps {
  gameState: GameState;
  catPhoto: string | null;
  isTransformed: boolean;
  level: number;
  visitedTiles: Set<string>;
}

export default function GameCanvas({ gameState, catPhoto, isTransformed, level, visitedTiles }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (catPhoto) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = catPhoto;
      img.onload = () => {
        catImageRef.current = img;
      };
    }
  }, [catPhoto]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    const centerX = w / 2;
    const centerY = h / 2;

    const catPixelX = gameState.catPosition.x;
    const catPixelY = gameState.catPosition.y;

    const viewTilesX = Math.ceil(w / TILE_PX / 2) + 2;
    const viewTilesY = Math.ceil(h / TILE_PX / 2) + 2;

    for (let dx = -viewTilesX; dx <= viewTilesX; dx++) {
      for (let dy = -viewTilesY; dy <= viewTilesY; dy++) {
        const gx = gameState.catGridX + dx;
        const gy = gameState.catGridY + dy;

        const tileWorldX = (gx - gameState.homeGridX) * TILE_PX;
        const tileWorldY = (gy - gameState.homeGridY) * TILE_PX;

        const screenX = centerX + (tileWorldX - catPixelX) - TILE_PX / 2;
        const screenY = centerY + (tileWorldY - catPixelY) - TILE_PX / 2;

        if (screenX > w + TILE_PX || screenY > h + TILE_PX || screenX < -TILE_PX || screenY < -TILE_PX) continue;

        const isHome = gx === gameState.homeGridX && gy === gameState.homeGridY;
        const isCurrent = dx === 0 && dy === 0;
        const tileKey = `${gx}:${gy}`;
        const isVisited = visitedTiles.has(tileKey);

        renderTile(ctx, gx, gy, screenX, screenY, isHome);

        if (!isCurrent && !isVisited) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy));
          const opacity = dist === 1 ? 0.72 : 0.88;
          ctx.fillStyle = `rgba(0, 0, 0, ${opacity})`;
          ctx.fillRect(screenX, screenY, TILE_PX, TILE_PX);
          ctx.fillStyle = "rgba(100, 80, 120, 0.2)";
          ctx.fillRect(screenX, screenY, TILE_PX, TILE_PX);
        }
      }
    }

    renderCat(
      ctx,
      centerX,
      centerY,
      gameState.direction,
      isTransformed,
      gameState.isJumping,
      gameState.jumpProgress,
      catImageRef.current,
    );

    renderMinimap(ctx, w - 110, 10, 100, 100, gameState.catGridX, gameState.catGridY, gameState.homeGridX, gameState.homeGridY, 8);

    const biomeName = getBiomeForGrid(gameState.catGridX, gameState.catGridY).replace(/_/g, " ");
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(10, h - 30, 180, 22);
    ctx.fillStyle = "#fff";
    ctx.font = "12px Nunito, sans-serif";
    ctx.fillText(`${biomeName}  •  ${gameState.catGridX}, ${gameState.catGridY}`, 16, h - 14);
  }, [gameState, isTransformed, visitedTiles]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      render();
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [render]);

  useEffect(() => {
    render();
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
      }}
    />
  );
}
