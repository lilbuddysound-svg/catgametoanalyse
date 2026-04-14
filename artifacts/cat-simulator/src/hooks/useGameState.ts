import { useState, useCallback, useRef } from "react";
import { TILE_PX, type Position, type GameState, isAtHome } from "@/lib/game-engine";

export function useGameState(homeGridX: number, homeGridY: number) {
  const [gameState, setGameState] = useState<GameState>({
    catPosition: { x: 0, y: 0 },
    catGridX: homeGridX,
    catGridY: homeGridY,
    homeGridX,
    homeGridY,
    cameraOffset: { x: 0, y: 0 },
    direction: "down",
    isMoving: false,
    isJumping: false,
    jumpProgress: 0,
  });

  const animFrameRef = useRef<number>(0);
  const jumpTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const moveCat = useCallback((dx: number, dy: number, speed: number) => {
    setGameState(prev => {
      const moveSpeed = speed * 2;
      const newX = prev.catPosition.x + dx * moveSpeed;
      const newY = prev.catPosition.y + dy * moveSpeed;
      const newGridX = prev.homeGridX + Math.round(newX / TILE_PX);
      const newGridY = prev.homeGridY + Math.round(newY / TILE_PX);

      let direction = prev.direction;
      if (Math.abs(dx) > Math.abs(dy)) {
        direction = dx > 0 ? "right" : "left";
      } else if (dy !== 0) {
        direction = dy > 0 ? "down" : "up";
      }

      return {
        ...prev,
        catPosition: { x: newX, y: newY },
        catGridX: newGridX,
        catGridY: newGridY,
        direction,
        isMoving: true,
      };
    });
  }, []);

  const stopMoving = useCallback(() => {
    setGameState(prev => ({ ...prev, isMoving: false }));
  }, []);

  const jump = useCallback((jumpHeight: number) => {
    setGameState(prev => {
      if (prev.isJumping) return prev;
      return { ...prev, isJumping: true, jumpProgress: 0 };
    });

    const startTime = Date.now();
    const duration = 500 + jumpHeight * 50;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      setGameState(prev => ({
        ...prev,
        jumpProgress: progress,
        isJumping: progress < 1,
      }));

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  }, []);

  const checkIsAtHome = useCallback(() => {
    return isAtHome(gameState.catGridX, gameState.catGridY, gameState.homeGridX, gameState.homeGridY);
  }, [gameState]);

  return {
    gameState,
    moveCat,
    stopMoving,
    jump,
    checkIsAtHome,
  };
}
