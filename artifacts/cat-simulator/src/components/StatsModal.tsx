interface StatsModalProps {
  catName: string;
  level: number;
  xp: number;
  xpToNext: number;
  speed: number;
  jumpHeight: number;
  isTransformed: boolean;
  personalityType: string;
  tilesExplored: number;
  totalSessions: number;
  timesLost: number;
  onClose: () => void;
}

export default function StatsModal({
  catName,
  level,
  xp,
  xpToNext,
  speed,
  jumpHeight,
  isTransformed,
  personalityType,
  tilesExplored,
  totalSessions,
  timesLost,
  onClose,
}: StatsModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 20,
          padding: 32,
          maxWidth: 360,
          width: "90%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 48 }}>{isTransformed ? "\uD83D\uDC08" : "\uD83D\uDC31"}</div>
          <h2 style={{ fontSize: 24, fontWeight: "bold", color: "#333", fontFamily: "Nunito, sans-serif" }}>
            {catName}
          </h2>
          <p style={{ color: "#888", fontSize: 13, fontFamily: "Nunito, sans-serif", textTransform: "capitalize" }}>
            {personalityType} Cat
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
          marginBottom: 20,
        }}>
          <StatBox label="Level" value={`${level}${isTransformed ? " (BIG)" : ""}`} color="#FF8C00" />
          <StatBox label="XP" value={level >= 10 ? "MAX" : `${xp}/${xpToNext}`} color="#4CAF50" />
          <StatBox label="Speed" value={speed.toFixed(1)} color="#2196F3" />
          <StatBox label="Jump" value={jumpHeight.toFixed(1)} color="#9C27B0" />
          <StatBox label="Tiles Found" value={String(tilesExplored)} color="#FF5722" />
          <StatBox label="Sessions" value={String(totalSessions)} color="#607D8B" />
        </div>

        {timesLost > 0 && (
          <p style={{
            textAlign: "center",
            color: "#e53935",
            fontSize: 12,
            fontFamily: "Nunito, sans-serif",
            marginBottom: 16,
          }}>
            Times lost: {timesLost}
          </p>
        )}

        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #FF8C00, #FF6B35)",
            color: "#fff",
            fontSize: 16,
            fontWeight: "bold",
            cursor: "pointer",
            fontFamily: "Nunito, sans-serif",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{
      background: `${color}15`,
      borderRadius: 12,
      padding: "10px 12px",
      textAlign: "center",
    }}>
      <div style={{ fontSize: 18, fontWeight: "bold", color, fontFamily: "Nunito, sans-serif" }}>{value}</div>
      <div style={{ fontSize: 11, color: "#888", fontFamily: "Nunito, sans-serif" }}>{label}</div>
    </div>
  );
}
