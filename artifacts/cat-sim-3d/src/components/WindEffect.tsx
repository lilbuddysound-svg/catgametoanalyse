import { useState, useEffect } from "react";
import { input } from "@/lib/input";

// Pre-computed streak data — no Math.random() in render
const STREAKS = Array.from({ length: 16 }, (_, i) => ({
  top:      4 + i * 5.8,
  width:    50 + ((i * 37) % 90),
  duration: 0.30 + (i % 5) * 0.09,
  delay:    i * 0.055,
  opacity:  0.18 + (i % 4) * 0.07,
  thickness: i % 3 === 0 ? 2 : 1,
}));

export function WindEffect() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setActive(input.run && (input.forward || input.backward));
    }, 90);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 8, overflow: "hidden", opacity: active ? 1 : 0, transition: "opacity 0.35s ease" }}>
      <style>{`
        @keyframes windStreak {
          0%   { transform: translateX(-180px); opacity: 0; }
          15%  { opacity: 1; }
          80%  { opacity: 0.7; }
          100% { transform: translateX(105vw);  opacity: 0; }
        }
      `}</style>
      {STREAKS.map((s, i) => (
        <div key={i} style={{
          position: "absolute",
          left: 0,
          top: `${s.top}%`,
          width: s.width,
          height: s.thickness,
          borderRadius: "50%",
          background: `linear-gradient(90deg,transparent,rgba(220,235,255,${s.opacity}),transparent)`,
          animation: `windStreak ${s.duration}s linear ${s.delay}s infinite`,
        }} />
      ))}
    </div>
  );
}
