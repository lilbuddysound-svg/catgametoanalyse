import { useState, useEffect, useCallback, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCreateCat,
  useGetCat,
  useAddXp,
  useGenerateTile,
  useStartSession,
  useEndSession,
  useRecoverCat,
  useGetCatStats,
  getGetCatQueryKey,
  getGetCatStatsQueryKey,
} from "@workspace/api-client-react";
import { latLngToGrid, TILE_PX } from "@/lib/game-engine";
import { useGameState } from "@/hooks/useGameState";
import GameCanvas from "@/components/GameCanvas";
import Joystick from "@/components/Joystick";
import HUD from "@/components/HUD";
import SetupScreen from "@/components/SetupScreen";
import StatsModal from "@/components/StatsModal";
import LostCatModal from "@/components/LostCatModal";
import TransformationModal from "@/components/TransformationModal";

type GamePhase = "setup" | "loading" | "playing" | "lost";

export default function Game() {
  const [phase, setPhase] = useState<GamePhase>("setup");
  const [catId, setCatId] = useState<number | null>(() => {
    const stored = localStorage.getItem("catSimCatId");
    return stored ? parseInt(stored, 10) : null;
  });
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [catPhoto, setCatPhoto] = useState<string | null>(() => localStorage.getItem("catSimPhoto"));
  const [homeGrid, setHomeGrid] = useState({ lat: 0, lng: 0 });
  const [showStats, setShowStats] = useState(false);
  const [showTransformation, setShowTransformation] = useState(false);
  const [gpsPosition, setGpsPosition] = useState<{ lat: number; lng: number } | null>(null);
  const prevLevelRef = useRef(0);

  const queryClient = useQueryClient();
  const createCatMutation = useCreateCat();
  const addXpMutation = useAddXp();
  const generateTileMutation = useGenerateTile();
  const startSessionMutation = useStartSession();
  const endSessionMutation = useEndSession();
  const recoverCatMutation = useRecoverCat();

  const { data: catData } = useGetCat(catId ?? 0, {
    query: { enabled: !!catId },
  });
  const { data: statsData } = useGetCatStats(catId ?? 0, {
    query: { enabled: !!catId },
  });

  const { gameState, moveCat, stopMoving, jump } = useGameState(homeGrid.lat, homeGrid.lng);

  const lastTileRef = useRef<string>("");
  const xpIntervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (catId && !sessionId) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGpsPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          () => {
            setGpsPosition({ lat: 40.7128, lng: -74.006 });
          },
        );
      } else {
        setGpsPosition({ lat: 40.7128, lng: -74.006 });
      }
    }
  }, [catId, sessionId]);

  useEffect(() => {
    if (catId && gpsPosition && !sessionId) {
      const grid = latLngToGrid(gpsPosition.lat, gpsPosition.lng);
      setHomeGrid(grid);

      startSessionMutation.mutate(
        {
          data: {
            catId,
            homeLat: gpsPosition.lat,
            homeLng: gpsPosition.lng,
            homeGridLat: grid.gridLat,
            homeGridLng: grid.gridLng,
          },
        },
        {
          onSuccess: (session) => {
            setSessionId(session.id);
            if (session.isLost) {
              setPhase("lost");
            } else {
              setPhase("playing");
            }

            generateTileMutation.mutate({
              data: {
                gridLat: grid.gridLat,
                gridLng: grid.gridLng,
                catId,
              },
            });
          },
        },
      );
    }
  }, [catId, gpsPosition]);

  useEffect(() => {
    if (catData) {
      if (prevLevelRef.current > 0 && prevLevelRef.current < 10 && catData.level >= 10) {
        setShowTransformation(true);
      }
      prevLevelRef.current = catData.level;
    }
  }, [catData?.level]);

  useEffect(() => {
    if (phase !== "playing" || !catId) return;

    const tileKey = `${gameState.catGridX}:${gameState.catGridY}`;
    if (tileKey !== lastTileRef.current) {
      lastTileRef.current = tileKey;

      generateTileMutation.mutate({
        data: {
          gridLat: gameState.catGridX,
          gridLng: gameState.catGridY,
          catId,
        },
      });

      addXpMutation.mutate(
        { id: catId, data: { amount: 10 } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getGetCatQueryKey(catId) });
            queryClient.invalidateQueries({ queryKey: getGetCatStatsQueryKey(catId) });
          },
        },
      );
    }
  }, [gameState.catGridX, gameState.catGridY, phase, catId]);

  useEffect(() => {
    if (phase !== "playing" || !catId) return;

    xpIntervalRef.current = setInterval(() => {
      addXpMutation.mutate(
        { id: catId, data: { amount: 2 } },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getGetCatQueryKey(catId) });
          },
        },
      );
    }, 30000);

    return () => {
      if (xpIntervalRef.current) clearInterval(xpIntervalRef.current);
    };
  }, [phase, catId]);

  useEffect(() => {
    if (phase !== "playing") return;

    const handleKey = (e: KeyboardEvent) => {
      const speed = catData?.speed ?? 1;
      switch (e.key) {
        case "ArrowUp":
        case "w":
          moveCat(0, -1, speed);
          break;
        case "ArrowDown":
        case "s":
          moveCat(0, 1, speed);
          break;
        case "ArrowLeft":
        case "a":
          moveCat(-1, 0, speed);
          break;
        case "ArrowRight":
        case "d":
          moveCat(1, 0, speed);
          break;
        case " ":
          jump(catData?.jumpHeight ?? 1);
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
        stopMoving();
      }
    };

    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [phase, catData?.speed, catData?.jumpHeight, moveCat, stopMoving, jump]);

  const handleSetup = useCallback((name: string, photoUrl: string) => {
    setCatPhoto(photoUrl);
    localStorage.setItem("catSimPhoto", photoUrl);

    createCatMutation.mutate(
      { data: { name, photoUrl } },
      {
        onSuccess: (cat) => {
          setCatId(cat.id);
          localStorage.setItem("catSimCatId", String(cat.id));
          setPhase("loading");
        },
      },
    );
  }, []);

  const handleGoHome = useCallback(() => {
    const { homeGridX, homeGridY } = gameState;
    const targetX = 0;
    const targetY = 0;

    const dx = targetX - gameState.catPosition.x;
    const dy = targetY - gameState.catPosition.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy)) / 4;

    let step = 0;
    const moveHome = () => {
      if (step >= steps) {
        stopMoving();
        return;
      }
      step++;
      const normDx = dx !== 0 ? dx / Math.abs(dx) : 0;
      const normDy = dy !== 0 ? dy / Math.abs(dy) : 0;
      moveCat(normDx, normDy, (catData?.speed ?? 1) * 2);
      requestAnimationFrame(moveHome);
    };
    moveHome();
  }, [gameState, catData?.speed, moveCat, stopMoving]);

  const handleRecover = useCallback(() => {
    if (!sessionId) return;
    recoverCatMutation.mutate(
      { id: sessionId },
      {
        onSuccess: () => {
          setPhase("playing");
        },
      },
    );
  }, [sessionId]);

  const handleJoystickMove = useCallback((dx: number, dy: number) => {
    moveCat(dx, dy, catData?.speed ?? 1);
  }, [moveCat, catData?.speed]);

  const handleJump = useCallback(() => {
    jump(catData?.jumpHeight ?? 1);
  }, [jump, catData?.jumpHeight]);

  if (phase === "setup" && !catId) {
    return <SetupScreen onStart={handleSetup} isLoading={createCatMutation.isPending} />;
  }

  if (phase === "setup" && catId) {
    setPhase("loading");
  }

  if (phase === "lost") {
    return (
      <LostCatModal
        catName={catData?.name ?? "Kitty"}
        onRecover={handleRecover}
        isRecovering={recoverCatMutation.isPending}
      />
    );
  }

  if (phase === "loading" || !catData) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        zIndex: 100,
      }}>
        <div style={{ textAlign: "center", color: "#fff" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>{"\uD83D\uDC31"}</div>
          <p style={{ fontSize: 18, fontFamily: "Nunito, sans-serif" }}>
            Finding your location...
          </p>
          <p style={{ fontSize: 13, opacity: 0.7, marginTop: 8, fontFamily: "Nunito, sans-serif" }}>
            Please allow GPS access
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden" }}>
      <GameCanvas
        gameState={gameState}
        catPhoto={catPhoto}
        isTransformed={catData.isTransformed}
        level={catData.level}
      />

      <HUD
        catName={catData.name}
        level={catData.level}
        xp={catData.xp}
        xpToNext={catData.xpToNext}
        isTransformed={catData.isTransformed}
        gameState={gameState}
        onGoHome={handleGoHome}
        onShowStats={() => setShowStats(true)}
      />

      <Joystick
        onMove={handleJoystickMove}
        onStop={stopMoving}
        onJump={handleJump}
      />

      {showStats && (
        <StatsModal
          catName={catData.name}
          level={catData.level}
          xp={catData.xp}
          xpToNext={catData.xpToNext}
          speed={catData.speed}
          jumpHeight={catData.jumpHeight}
          isTransformed={catData.isTransformed}
          personalityType={catData.personalityType}
          tilesExplored={statsData?.totalTilesExplored ?? 0}
          totalSessions={statsData?.totalSessions ?? 0}
          timesLost={statsData?.timesLost ?? 0}
          onClose={() => setShowStats(false)}
        />
      )}

      {showTransformation && (
        <TransformationModal
          catName={catData.name}
          onClose={() => setShowTransformation(false)}
        />
      )}
    </div>
  );
}
