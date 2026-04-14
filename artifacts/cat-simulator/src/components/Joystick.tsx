import { useRef, useCallback, useEffect, useState } from "react";

interface JoystickProps {
  onMove: (dx: number, dy: number) => void;
  onStop: () => void;
  onJump: () => void;
}

export default function Joystick({ onMove, onStop, onJump }: JoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stick, setStick] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const stickRef = useRef({ x: 0, y: 0 });

  const maxDistance = 40;

  const handleStart = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clampedDist = Math.min(dist, maxDistance);

    const normX = dist > 0 ? (dx / dist) * clampedDist : 0;
    const normY = dist > 0 ? (dy / dist) * clampedDist : 0;

    setStick({ x: normX, y: normY });
    stickRef.current = { x: normX / maxDistance, y: normY / maxDistance };
    setActive(true);

    if (!intervalRef.current) {
      intervalRef.current = setInterval(() => {
        const s = stickRef.current;
        if (Math.abs(s.x) > 0.1 || Math.abs(s.y) > 0.1) {
          onMove(s.x, s.y);
        }
      }, 16);
    }
  }, [onMove]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clampedDist = Math.min(dist, maxDistance);

    const normX = dist > 0 ? (dx / dist) * clampedDist : 0;
    const normY = dist > 0 ? (dy / dist) * clampedDist : 0;

    setStick({ x: normX, y: normY });
    stickRef.current = { x: normX / maxDistance, y: normY / maxDistance };
  }, [active]);

  const handleEnd = useCallback(() => {
    setStick({ x: 0, y: 0 });
    stickRef.current = { x: 0, y: 0 };
    setActive(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = undefined;
    }
    onStop();
  }, [onStop]);

  useEffect(() => {
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = () => handleEnd();
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onMouseUp = () => handleEnd();

    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [handleMove, handleEnd]);

  return (
    <div style={{ position: "fixed", bottom: 40, left: 40, zIndex: 20, display: "flex", gap: 20, alignItems: "end" }}>
      <div
        ref={containerRef}
        style={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.25)",
          border: "2px solid rgba(255,255,255,0.3)",
          position: "relative",
          touchAction: "none",
          cursor: "pointer",
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          if (e.touches.length > 0) {
            handleStart(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: active ? "rgba(255,165,0,0.8)" : "rgba(255,255,255,0.5)",
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(calc(-50% + ${stick.x}px), calc(-50% + ${stick.y}px))`,
            transition: active ? "none" : "transform 0.2s ease",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
          }}
        />
      </div>
      <button
        onClick={onJump}
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "rgba(255,165,0,0.6)",
          border: "2px solid rgba(255,255,255,0.4)",
          color: "#fff",
          fontSize: 14,
          fontWeight: "bold",
          cursor: "pointer",
          fontFamily: "Nunito, sans-serif",
          touchAction: "none",
        }}
      >
        JUMP
      </button>
    </div>
  );
}
