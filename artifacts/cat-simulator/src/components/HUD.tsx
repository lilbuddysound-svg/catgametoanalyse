import { isAtHome } from "@/lib/game-engine";
import type { GameState } from "@/lib/game-engine";

interface HUDProps {
  catName: string;
  level: number;
  xp: number;
  xpToNext: number;
  isTransformed: boolean;
  gameState: GameState;
  onGoHome: () => void;
  onShowStats: () => void;
}

export default function HUD({ catName, level, xp, xpToNext, isTransformed, gameState, onGoHome, onShowStats }: HUDProps) {
  const atHome = isAtHome(gameState.catGridX, gameState.catGridY, gameState.homeGridX, gameState.homeGridY);
  const xpPercent = xpToNext > 0 ? (xp / xpToNext) * 100 : 100;

  return (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 10, pointerEvents: "none" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: "12px 16px",
      }}>
        <div style={{
          background: "rgba(0,0,0,0.6)",
          borderRadius: 16,
          padding: "10px 16px",
          color: "#fff",
          pointerEvents: "auto",
          minWidth: 180,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 20 }}>
              {isTransformed ? "\uD83D\uDC08" : "\uD83D\uDC31"}
            </span>
            <span style={{ fontWeight: "bold", fontSize: 16, fontFamily: "Nunito, sans-serif" }}>
              {catName}
            </span>
          </div>

          <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4, fontFamily: "Nunito, sans-serif" }}>
            Level {level}{isTransformed ? " (Transformed!)" : ""} {level < 10 ? `- ${xp}/${xpToNext} XP` : "- MAX"}
          </div>

          <div style={{
            width: "100%",
            height: 8,
            background: "rgba(255,255,255,0.2)",
            borderRadius: 4,
            overflow: "hidden",
          }}>
            <div style={{
              width: `${xpPercent}%`,
              height: "100%",
              background: isTransformed
                ? "linear-gradient(90deg, #FFD700, #FF8C00)"
                : "linear-gradient(90deg, #4CAF50, #8BC34A)",
              borderRadius: 4,
              transition: "width 0.3s ease",
            }} />
          </div>

          {!atHome && (
            <div style={{
              marginTop: 8,
              fontSize: 11,
              color: "#FFD700",
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontFamily: "Nunito, sans-serif",
            }}>
              <span style={{ fontSize: 14 }}>{"\uD83C\uDFE0"}</span>
              Away from home - return before leaving!
            </div>
          )}

          {atHome && (
            <div style={{
              marginTop: 8,
              fontSize: 11,
              color: "#8BC34A",
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontFamily: "Nunito, sans-serif",
            }}>
              <span style={{ fontSize: 14 }}>{"\uD83C\uDFE0"}</span>
              Safe at home
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, pointerEvents: "auto" }}>
          <button
            onClick={onShowStats}
            style={{
              background: "rgba(0,0,0,0.6)",
              border: "none",
              borderRadius: 12,
              padding: "8px 14px",
              color: "#fff",
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "Nunito, sans-serif",
            }}
          >
            Stats
          </button>
          {!atHome && (
            <button
              onClick={onGoHome}
              style={{
                background: "rgba(255,165,0,0.8)",
                border: "none",
                borderRadius: 12,
                padding: "8px 14px",
                color: "#fff",
                fontSize: 13,
                cursor: "pointer",
                fontWeight: "bold",
                fontFamily: "Nunito, sans-serif",
              }}
            >
              Go Home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
