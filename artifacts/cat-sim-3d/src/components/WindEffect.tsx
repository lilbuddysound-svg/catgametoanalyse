import { useState, useEffect } from "react";
import { input } from "@/lib/input";

// Radial speed-lines that radiate from a vanishing point toward the viewer
// The outer div sets the rotation angle, inner div animates opacity+scale
const HORIZON = { x: 50, y: 44 }; // vanishing point in %

const STREAKS = Array.from({ length: 24 }, (_, i) => {
  const angle    = (i / 24) * 360;                         // evenly spread around full circle
  const rad      = (angle * Math.PI) / 180;
  const length   = 80  + ((i * 37) % 120);                 // 80–200px long
  const width    = 1   + (i % 3) * 0.6;                    // 1–2.2px wide
  const duration = 0.18 + ((i * 7) % 7) * 0.028;          // 0.18–0.37s
  const delay    = (i * 0.039) % 0.25;                     // stagger
  const opacity  = 0.12 + (i % 5) * 0.05;                  // 0.12–0.32
  // position the streak anchor at the vanishing point
  const cx = HORIZON.x;
  const cy = HORIZON.y;
  // The streak points outward from the anchor by the angle
  // We offset slightly so there's a visible gap at center
  const gapPx = 18 + (i % 4) * 8;
  return { angle, rad, cx, cy, length, width, duration, delay, opacity, gapPx };
});

export function WindEffect() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setActive(input.run && (input.forward || input.backward));
    }, 90);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 8,
      overflow: "hidden", opacity: active ? 1 : 0, transition: "opacity 0.35s ease",
    }}>
      <style>{`
        @keyframes windRush {
          0%   { opacity: 0;   transform: scaleX(0.05); }
          12%  { opacity: 1; }
          75%  { opacity: 0.85; }
          100% { opacity: 0;   transform: scaleX(1); }
        }
      `}</style>
      {STREAKS.map((s, i) => (
        <div key={i} style={{
          position: "absolute",
          left:  `${s.cx}%`,
          top:   `${s.cy}%`,
          transform: `rotate(${s.angle}deg)`,
          transformOrigin: "0 50%",
        }}>
          {/* Gap spacer so streaks don't pile up at center */}
          <div style={{
            width: s.gapPx + s.length,
            height: s.width,
            paddingLeft: s.gapPx,
            boxSizing: "border-box",
            animation: `windRush ${s.duration}s linear ${s.delay}s infinite`,
            transformOrigin: "left center",
          }}>
            <div style={{
              width: s.length,
              height: s.width,
              borderRadius: 4,
              background: `linear-gradient(90deg, rgba(210,235,255,${s.opacity}), transparent)`,
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}
