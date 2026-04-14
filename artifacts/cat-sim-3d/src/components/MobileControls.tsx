import { useEffect, useRef } from "react";
import { input } from "@/lib/input";

export function MobileControls() {
  const isRunning = useRef(false);

  const btn = (
    label: string,
    onStart: () => void,
    onEnd: () => void,
    style: React.CSSProperties,
    extra?: React.CSSProperties,
  ) => ({
    label,
    onStart,
    onEnd,
    style: { ...btnBase, ...style, ...extra },
  });

  const btnBase: React.CSSProperties = {
    position: "absolute",
    width: 56,
    height: 56,
    borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.4)",
    background: "rgba(0,0,0,0.45)",
    color: "#fff",
    fontSize: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    userSelect: "none",
    WebkitUserSelect: "none",
    touchAction: "none",
    cursor: "pointer",
  };

  const buttons = [
    btn("↑",  () => { input.forward = true; },  () => { input.forward = false; },   { bottom: 150, left: "50%", transform: "translateX(-50%)" }),
    btn("↓",  () => { input.backward = true; }, () => { input.backward = false; },  { bottom: 80, left: "50%", transform: "translateX(-50%)" }),
    btn("←",  () => { input.left = true; },     () => { input.left = false; },       { bottom: 115, left: "calc(50% - 70px)", transform: "none" }),
    btn("→",  () => { input.right = true; },    () => { input.right = false; },      { bottom: 115, left: "calc(50% + 14px)", transform: "none" }),
    btn("↟",  () => { input.jump = true; input.jumpConsumed = false; }, () => { input.jump = false; }, { bottom: 80, right: 20 }),
    btn("⚡",  () => { input.run = true; }, () => { input.run = false; }, { bottom: 150, right: 20, background: "rgba(255,140,0,0.5)" }),
  ];

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}>
      {buttons.map((b, i) => (
        <div
          key={i}
          style={{ ...b.style, pointerEvents: "auto" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); b.onStart(); }}
          onPointerUp={() => b.onEnd()}
          onPointerLeave={() => b.onEnd()}
        >
          {b.label}
        </div>
      ))}
    </div>
  );
}
