import { useState, useEffect } from "react";
import { input } from "@/lib/input";

// Pre-computed streak data — vertical "wind in face" lines, no Math.random() in render
const STREAKS = Array.from({ length: 20 }, (_, i) => ({
  left:     3 + i * 4.8,           // horizontal position across screen (%)
  height:   80 + ((i * 53) % 120), // px tall
  duration: 0.22 + (i % 5) * 0.07,
  delay:    i * 0.04,
  opacity:  0.14 + (i % 4) * 0.06,
  width:    i % 4 === 0 ? 2.5 : 1.5,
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
    <div style={{
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 8,
      overflow: "hidden", opacity: active ? 1 : 0, transition: "opacity 0.35s ease",
    }}>
      <style>{`
        @keyframes windFall {
          0%   { transform: translateY(-120px); opacity: 0; }
          12%  { opacity: 1; }
          82%  { opacity: 0.6; }
          100% { transform: translateY(108vh); opacity: 0; }
        }
      `}</style>
      {STREAKS.map((s, i) => (
        <div key={i} style={{
          position: "absolute",
          top: 0,
          left: `${s.left}%`,
          width: s.width,
          height: s.height,
          borderRadius: 4,
          background: `linear-gradient(180deg,transparent,rgba(210,232,255,${s.opacity}),transparent)`,
          animation: `windFall ${s.duration}s linear ${s.delay}s infinite`,
        }} />
      ))}
    </div>
  );
}
