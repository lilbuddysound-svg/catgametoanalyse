import type { CSSProperties } from "react";

interface Props { escapeCount: number }

export function PawOverlay({ escapeCount }: Props) {
  const remain = 5 - escapeCount;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 25, pointerEvents: "none", fontFamily: "'Nunito',sans-serif" }}>
      {/* 4 corner paws */}
      <Paw corner="top-left"     />
      <Paw corner="top-right"    />
      <Paw corner="bottom-left"  />
      <Paw corner="bottom-right" />
      {/* Centre label */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "rgba(0,0,0,0.65)", borderRadius: 16, padding: "12px 22px",
        color: "#fff", textAlign: "center", backdropFilter: "blur(6px)",
      }}>
        <div style={{ fontSize: 28, marginBottom: 4 }}>🐾 PAWS ACTIVATED</div>
        <div style={{ fontSize: 13, opacity: 0.8 }}>SPACE ×{remain} to break free</div>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginTop: 8 }}>
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} style={{
              width: 14, height: 14, borderRadius: "50%",
              background: i < (5 - remain) ? "#88ffcc" : "rgba(255,255,255,0.25)",
              border: "1px solid rgba(255,255,255,0.4)",
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Paw({ corner }: { corner: string }) {
  const style: CSSProperties = {
    position: "absolute", fontSize: 48,
    filter: "drop-shadow(0 0 12px #88ffccaa)",
    animation: "pawPulse 0.7s ease-in-out infinite alternate",
  };
  if (corner === "top-left")     { style.top = 24;    style.left = 24;    style.transform = "rotate(45deg)"; }
  if (corner === "top-right")    { style.top = 24;    style.right = 24;   style.transform = "rotate(-45deg) scaleX(-1)"; }
  if (corner === "bottom-left")  { style.bottom = 90; style.left = 24;    style.transform = "rotate(135deg)"; }
  if (corner === "bottom-right") { style.bottom = 90; style.right = 24;   style.transform = "rotate(-135deg) scaleX(-1)"; }
  return (
    <>
      <style>{`@keyframes pawPulse { from { opacity:0.7; transform:${style.transform} scale(1); } to { opacity:1; transform:${style.transform} scale(1.15); } }`}</style>
      <div style={style}>🐾</div>
    </>
  );
}
