import { useRef, useEffect } from "react";
import { input } from "@/lib/input";

const JOYSTICK_R = 52;

export function MobileControls() {
  const joystickZoneRef = useRef<HTMLDivElement>(null!);
  const stickBase       = useRef<{ x: number; y: number; id: number } | null>(null);
  const stickKnob       = useRef<HTMLDivElement>(null!);
  const stickRing       = useRef<HTMLDivElement>(null!);

  useEffect(() => {
    const el = joystickZoneRef.current;

    const onDown = (e: PointerEvent) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      stickBase.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (stickRing.current) {
        stickRing.current.style.left    = `${e.clientX - 52}px`;
        stickRing.current.style.top     = `${e.clientY - 52}px`;
        stickRing.current.style.opacity = "1";
      }
      if (stickKnob.current) {
        stickKnob.current.style.left    = `${e.clientX - 20}px`;
        stickKnob.current.style.top     = `${e.clientY - 20}px`;
        stickKnob.current.style.opacity = "1";
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!stickBase.current || e.pointerId !== stickBase.current.id) return;
      e.preventDefault();
      const dx   = e.clientX - stickBase.current.x;
      const dy   = e.clientY - stickBase.current.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cx   = dist > 0 ? dx / dist : 0;
      const cy   = dist > 0 ? dy / dist : 0;
      const cd   = Math.min(dist, JOYSTICK_R);
      if (stickKnob.current) {
        stickKnob.current.style.left = `${stickBase.current.x + cx * cd - 20}px`;
        stickKnob.current.style.top  = `${stickBase.current.y + cy * cd - 20}px`;
      }
      if (dist < 10) { input.forward = input.backward = input.left = input.right = false; return; }
      const nx = dx / Math.max(dist, JOYSTICK_R);
      const ny = dy / Math.max(dist, JOYSTICK_R);
      input.forward  = ny < -0.28;
      input.backward = ny > 0.28;
      input.left     = nx < -0.28;
      input.right    = nx > 0.28;
    };

    const onUp = (e: PointerEvent) => {
      if (!stickBase.current || e.pointerId !== stickBase.current.id) return;
      stickBase.current = null;
      input.forward = input.backward = input.left = input.right = false;
      if (stickRing.current) stickRing.current.style.opacity = "0";
      if (stickKnob.current) stickKnob.current.style.opacity = "0";
    };

    el.addEventListener("pointerdown",   onDown,  { passive: false });
    el.addEventListener("pointermove",   onMove,  { passive: false });
    el.addEventListener("pointerup",     onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown",   onDown);
      el.removeEventListener("pointermove",   onMove);
      el.removeEventListener("pointerup",     onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // Action buttons — attack removed (HUD class button handles it)
  type BtnDef = { label: string; bottom: number; right: number; size: number; bg: string; fz: number; onStart: () => void; onEnd: () => void };
  const btns: BtnDef[] = [
    {
      label: "↟", bottom: 90, right: 28, size: 72, bg: "rgba(0,0,0,0.45)", fz: 28,
      onStart: () => { input.jump = true; input.jumpConsumed = false; },
      onEnd:   () => { input.jump = false; },
    },
    {
      label: "⚡", bottom: 192, right: 28, size: 60, bg: "rgba(255,140,0,0.5)", fz: 22,
      onStart: () => { input.run = true; },
      onEnd:   () => { input.run = false; },
    },
    {
      label: "😾", bottom: 285, right: 28, size: 52, bg: "rgba(100,70,188,0.52)", fz: 20,
      onStart: () => { input.hiss = true; },
      onEnd:   () => {},
    },
  ];

  return (
    // Outer wrapper: pointer-events none so HUD buttons above are clickable
    <div style={{ position: "fixed", inset: 0, zIndex: 20, touchAction: "none", pointerEvents: "none" }}>

      {/* Joystick visual indicators — rendered above the zone div */}
      <div ref={stickRing} style={{
        position: "fixed", width: 104, height: 104, borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.25)",
        background: "rgba(0,0,0,0.18)",
        opacity: 0, pointerEvents: "none", transition: "opacity 0.12s",
      }} />
      <div ref={stickKnob} style={{
        position: "fixed", width: 40, height: 40, borderRadius: "50%",
        background: "rgba(255,255,255,0.38)",
        border: "2px solid rgba(255,255,255,0.6)",
        opacity: 0, pointerEvents: "none", transition: "opacity 0.12s",
      }} />

      {/* Left 55% joystick capture zone */}
      <div ref={joystickZoneRef} style={{
        position: "absolute", left: 0, top: 0, width: "55%", height: "100%",
        pointerEvents: "auto",
      }}>
        {/* Faint guide ring */}
        <div style={{
          position: "absolute", bottom: 100, left: 24,
          width: 104, height: 104, borderRadius: "50%",
          border: "1.5px solid rgba(255,255,255,0.1)",
          pointerEvents: "none",
        }} />
      </div>

      {/* Right-side action buttons */}
      {btns.map((b, i) => (
        <div key={i} style={{
          position: "absolute", bottom: b.bottom, right: b.right,
          width: b.size, height: b.size, borderRadius: "50%",
          background: b.bg, border: "2px solid rgba(255,255,255,0.3)",
          color: "#fff", fontSize: b.fz,
          display: "flex", alignItems: "center", justifyContent: "center",
          touchAction: "none", userSelect: "none", WebkitUserSelect: "none",
          cursor: "pointer", pointerEvents: "auto",
        }}
          onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); b.onStart(); }}
          onPointerUp={() => b.onEnd()}
          onPointerLeave={() => b.onEnd()}
        >
          {b.label}
        </div>
      ))}
    </div>
  );
}
