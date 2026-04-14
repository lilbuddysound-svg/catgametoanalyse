import { TILE_PX, BIOME_COLORS, seedRng, getBiomeForGrid, type Position } from "./game-engine";

export function renderTile(
  ctx: CanvasRenderingContext2D,
  gridX: number,
  gridY: number,
  screenX: number,
  screenY: number,
  isHome: boolean,
) {
  const biome = getBiomeForGrid(gridX, gridY);
  const colors = BIOME_COLORS[biome] || BIOME_COLORS.cozy_town;
  const seed = Math.abs(gridX * 73856093 ^ gridY * 19349663);
  const rng = seedRng(seed);

  ctx.fillStyle = colors.bg;
  ctx.fillRect(screenX, screenY, TILE_PX, TILE_PX);

  ctx.strokeStyle = colors.accent + "40";
  ctx.lineWidth = 0.5;
  ctx.strokeRect(screenX, screenY, TILE_PX, TILE_PX);

  const pattern = colors.pattern;
  ctx.fillStyle = colors.accent + "60";

  if (pattern === "trees" || pattern === "grass" || pattern === "flowers" || pattern === "mushrooms") {
    for (let i = 0; i < 3; i++) {
      const px = screenX + rng() * (TILE_PX - 10) + 5;
      const py = screenY + rng() * (TILE_PX - 10) + 5;
      ctx.beginPath();
      if (pattern === "trees") {
        ctx.moveTo(px, py - 8);
        ctx.lineTo(px - 5, py + 4);
        ctx.lineTo(px + 5, py + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(px - 1, py + 4, 2, 4);
      } else if (pattern === "mushrooms") {
        ctx.arc(px, py, 4, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(px - 1, py, 2, 5);
      } else if (pattern === "flowers") {
        for (let j = 0; j < 5; j++) {
          const angle = (j / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(px + Math.cos(angle) * 3, py + Math.sin(angle) * 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillRect(px - 1, py, 2, 6);
        ctx.fillRect(px - 2, py, 4, 2);
      }
    }
  } else if (pattern === "houses" || pattern === "buildings" || pattern === "cottages" || pattern === "shops") {
    for (let i = 0; i < 2; i++) {
      const bx = screenX + rng() * (TILE_PX - 16) + 4;
      const by = screenY + rng() * (TILE_PX - 16) + 4;
      const bw = 10 + rng() * 6;
      const bh = 8 + rng() * 6;
      ctx.fillRect(bx, by, bw, bh);
      if (pattern === "houses" || pattern === "cottages") {
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + bw / 2, by - 5);
        ctx.lineTo(bx + bw, by);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#FFD70080";
      ctx.fillRect(bx + 2, by + 2, 3, 3);
      ctx.fillStyle = colors.accent + "60";
    }
  } else if (pattern === "crystals") {
    for (let i = 0; i < 4; i++) {
      const cx = screenX + rng() * (TILE_PX - 8) + 4;
      const cy = screenY + rng() * (TILE_PX - 12) + 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx - 3, cy + 2);
      ctx.lineTo(cx + 3, cy + 2);
      ctx.closePath();
      ctx.fillStyle = colors.accent + "80";
      ctx.fill();
    }
  } else if (pattern === "neon" || pattern === "circuits") {
    ctx.strokeStyle = colors.accent + "90";
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const sx = screenX + rng() * TILE_PX;
      const sy = screenY + rng() * TILE_PX;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + rng() * 20 - 10, sy + rng() * 20 - 10);
      ctx.stroke();
    }
    ctx.fillStyle = colors.accent;
    ctx.fillRect(screenX + rng() * (TILE_PX - 4), screenY + rng() * (TILE_PX - 4), 3, 3);
  } else if (pattern === "waves") {
    ctx.strokeStyle = colors.accent + "50";
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const wy = screenY + 10 + i * 18;
      ctx.beginPath();
      ctx.moveTo(screenX, wy);
      ctx.quadraticCurveTo(screenX + TILE_PX / 4, wy - 5, screenX + TILE_PX / 2, wy);
      ctx.quadraticCurveTo(screenX + 3 * TILE_PX / 4, wy + 5, screenX + TILE_PX, wy);
      ctx.stroke();
    }
  } else if (pattern === "clouds") {
    ctx.fillStyle = "#FFFFFF40";
    for (let i = 0; i < 2; i++) {
      const cx = screenX + rng() * (TILE_PX - 20) + 10;
      const cy = screenY + rng() * (TILE_PX - 10) + 5;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.arc(cx + 6, cy - 2, 5, 0, Math.PI * 2);
      ctx.arc(cx + 12, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern === "peaks") {
    ctx.fillStyle = colors.accent + "50";
    const mx = screenX + TILE_PX / 2;
    const my = screenY + 8;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx - 20, screenY + TILE_PX - 4);
    ctx.lineTo(mx + 20, screenY + TILE_PX - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FFFFFF60";
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx - 6, my + 10);
    ctx.lineTo(mx + 6, my + 10);
    ctx.closePath();
    ctx.fill();
  } else if (pattern === "arena") {
    ctx.strokeStyle = colors.accent + "60";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(screenX + TILE_PX / 2, screenY + TILE_PX / 2, TILE_PX / 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pattern === "shadows") {
    ctx.fillStyle = "#00000030";
    for (let i = 0; i < 5; i++) {
      const sx = screenX + rng() * TILE_PX;
      const sy = screenY + rng() * TILE_PX;
      ctx.fillRect(sx, sy, 2 + rng() * 4, 2 + rng() * 4);
    }
  }

  if (isHome) {
    ctx.fillStyle = "#FFD700";
    ctx.strokeStyle = "#8B4513";
    ctx.lineWidth = 1.5;
    const hx = screenX + TILE_PX / 2;
    const hy = screenY + TILE_PX / 2;
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy);
    ctx.lineTo(hx, hy - 12);
    ctx.lineTo(hx + 10, hy);
    ctx.lineTo(hx + 10, hy + 8);
    ctx.lineTo(hx - 10, hy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#8B4513";
    ctx.fillRect(hx - 2, hy + 2, 4, 6);
  }
}

export function renderCat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  direction: string,
  isTransformed: boolean,
  isJumping: boolean,
  jumpProgress: number,
  catImage: HTMLImageElement | null,
) {
  const size = isTransformed ? 20 : 14;
  const jumpOffset = isJumping ? Math.sin(jumpProgress * Math.PI) * 15 : 0;
  const drawY = y - jumpOffset;

  if (isJumping) {
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.ellipse(x, y + size / 2, size / 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (catImage && catImage.complete) {
    const imgSize = size * 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, drawY - 2, size, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(catImage, x - imgSize / 2, drawY - imgSize / 2 - 2, imgSize, imgSize);
    ctx.restore();
    ctx.strokeStyle = isTransformed ? "#FFD700" : "#FF8C00";
    ctx.lineWidth = isTransformed ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(x, drawY - 2, size, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = isTransformed ? "#FF8C00" : "#FFA07A";
    ctx.beginPath();
    ctx.ellipse(x, drawY, size * 0.8, size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isTransformed ? "#FF8C00" : "#FFA07A";
    ctx.beginPath();
    ctx.arc(x, drawY - size * 0.5, size * 0.5, 0, Math.PI * 2);
    ctx.fill();

    const earSize = isTransformed ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.35, drawY - size * 0.7);
    ctx.lineTo(x - size * 0.15, drawY - size * 0.7 - earSize);
    ctx.lineTo(x - size * 0.0, drawY - size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + size * 0.35, drawY - size * 0.7);
    ctx.lineTo(x + size * 0.15, drawY - size * 0.7 - earSize);
    ctx.lineTo(x + size * 0.0, drawY - size * 0.55);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#333";
    const eyeOff = direction === "left" ? -2 : direction === "right" ? 2 : 0;
    ctx.beginPath();
    ctx.arc(x - 3 + eyeOff, drawY - size * 0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 3 + eyeOff, drawY - size * 0.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FF69B4";
    ctx.beginPath();
    ctx.moveTo(x, drawY - size * 0.4);
    ctx.lineTo(x - 1.5, drawY - size * 0.35);
    ctx.lineTo(x + 1.5, drawY - size * 0.35);
    ctx.closePath();
    ctx.fill();

    if (isTransformed) {
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, drawY - size * 0.3, size + 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tailX = direction === "left" ? x + size * 0.7 : x - size * 0.7;
  ctx.strokeStyle = isTransformed ? "#FF8C00" : "#FFA07A";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tailX, drawY + size * 0.2);
  ctx.quadraticCurveTo(
    tailX + (direction === "left" ? 8 : -8),
    drawY - 5,
    tailX + (direction === "left" ? 5 : -5),
    drawY - 10
  );
  ctx.stroke();
}

export function renderMinimap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  catGridX: number,
  catGridY: number,
  homeGridX: number,
  homeGridY: number,
  viewRadius: number,
) {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);

  const cx = x + width / 2;
  const cy = y + height / 2;
  const scale = Math.min(width, height) / (viewRadius * 2 + 2) * 0.8;

  for (let gx = catGridX - viewRadius; gx <= catGridX + viewRadius; gx++) {
    for (let gy = catGridY - viewRadius; gy <= catGridY + viewRadius; gy++) {
      const biome = getBiomeForGrid(gx, gy);
      const colors = BIOME_COLORS[biome];
      if (colors) {
        const px = cx + (gx - catGridX) * scale;
        const py = cy + (gy - catGridY) * scale;
        ctx.fillStyle = colors.bg;
        ctx.fillRect(px - scale / 2, py - scale / 2, scale, scale);
      }
    }
  }

  const homePx = cx + (homeGridX - catGridX) * scale;
  const homePy = cy + (homeGridY - catGridY) * scale;
  ctx.fillStyle = "#FFD700";
  ctx.fillRect(homePx - 3, homePy - 3, 6, 6);

  ctx.fillStyle = "#FF4444";
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fill();
}
