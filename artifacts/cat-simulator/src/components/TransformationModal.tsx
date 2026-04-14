interface TransformationModalProps {
  catName: string;
  onClose: () => void;
}

export default function TransformationModal({ catName, onClose }: TransformationModalProps) {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
    }}>
      <div style={{
        background: "linear-gradient(135deg, #FFD700, #FF8C00)",
        borderRadius: 24,
        padding: 40,
        maxWidth: 400,
        width: "90%",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 80px rgba(255,165,0,0.3)",
        animation: "pulse 2s ease-in-out infinite",
      }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{"\u2728\uD83D\uDC08\u2728"}</div>
        <h2 style={{
          fontSize: 26,
          fontWeight: "bold",
          color: "#fff",
          marginBottom: 12,
          fontFamily: "Nunito, sans-serif",
          textShadow: "0 2px 8px rgba(0,0,0,0.3)",
        }}>
          TRANSFORMATION!
        </h2>
        <p style={{
          color: "rgba(255,255,255,0.9)",
          fontSize: 16,
          marginBottom: 8,
          fontFamily: "Nunito, sans-serif",
        }}>
          {catName} has reached Level 10!
        </p>
        <p style={{
          color: "rgba(255,255,255,0.8)",
          fontSize: 14,
          marginBottom: 24,
          fontFamily: "Nunito, sans-serif",
          lineHeight: 1.6,
        }}>
          Your small kitty has transformed into a powerful big cat!
          Enhanced speed, bigger jumps, and a majestic appearance!
        </p>

        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: 16,
          marginBottom: 24,
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>{"\uD83D\uDC31"}</div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, fontFamily: "Nunito, sans-serif" }}>Before</div>
          </div>
          <div style={{ fontSize: 24, alignSelf: "center", color: "#fff" }}>{"\u27A1\uFE0F"}</div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 32 }}>{"\uD83D\uDC08"}</div>
            <div style={{ color: "#fff", fontSize: 11, fontFamily: "Nunito, sans-serif", fontWeight: "bold" }}>After</div>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: 14,
            borderRadius: 12,
            border: "2px solid rgba(255,255,255,0.5)",
            background: "rgba(255,255,255,0.2)",
            color: "#fff",
            fontSize: 16,
            fontWeight: "bold",
            cursor: "pointer",
            fontFamily: "Nunito, sans-serif",
          }}
        >
          Continue Exploring!
        </button>
      </div>
    </div>
  );
}
