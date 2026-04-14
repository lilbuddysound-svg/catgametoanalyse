import { input } from "@/lib/input";

interface BtnDef {
  label: string;
  onStart: () => void;
  onEnd: () => void;
  style: React.CSSProperties;
}

const BASE: React.CSSProperties = {
  position: "absolute",
  borderRadius: "50%",
  border: "2px solid rgba(255,255,255,0.35)",
  background: "rgba(0,0,0,0.45)",
  color: "#fff",
  display: "flex", alignItems: "center", justifyContent: "center",
  userSelect: "none", WebkitUserSelect: "none",
  touchAction: "none", cursor: "pointer",
  fontSize: 20,
};

function b(label: string, onStart: () => void, onEnd: () => void, extra: React.CSSProperties): BtnDef {
  return { label, onStart, onEnd, style: { ...BASE, width: 52, height: 52, ...extra } };
}

export function MobileControls() {
  const buttons: BtnDef[] = [
    // D-pad
    b("↑", () => { input.forward = true; },  () => { input.forward = false; },  { bottom: 148, left: "50%", transform: "translateX(-50%)" }),
    b("↓", () => { input.backward = true; }, () => { input.backward = false; }, { bottom: 80, left: "50%", transform: "translateX(-50%)" }),
    b("←", () => { input.left = true; },     () => { input.left = false; },     { bottom: 114, left: "calc(50% - 68px)" }),
    b("→", () => { input.right = true; },    () => { input.right = false; },    { bottom: 114, left: "calc(50% + 16px)" }),

    // Action buttons (right side)
    b("↟",  () => { input.jump = true; input.jumpConsumed = false; }, () => { input.jump = false; }, { bottom: 80,  right: 20, width: 54, height: 54, fontSize: 24 }),
    b("⚡",  () => { input.run = true; },  () => { input.run = false; },  { bottom: 148, right: 20, background: "rgba(255,140,0,0.5)" }),

    // Attack (E) — top right cluster
    b("⚔",  () => { input.attack = true; input.attackConsumed = false; }, () => { input.attack = false; },
      { bottom: 224, right: 20, background: "rgba(220,60,60,0.55)", border: "2px solid rgba(255,100,100,0.5)", fontSize: 22 }),

    // Hiss (H) — below attack
    b("😾", () => { input.hiss = true; }, () => {},
      { bottom: 160, right: 84, background: "rgba(100,80,180,0.55)", border: "2px solid rgba(160,120,255,0.5)", width: 46, height: 46, fontSize: 20 }),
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
