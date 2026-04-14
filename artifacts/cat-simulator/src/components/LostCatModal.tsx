import { useState } from "react";

interface LostCatModalProps {
  catName: string;
  onRecover: () => void;
  isRecovering: boolean;
}

export default function LostCatModal({ catName, onRecover, isRecovering }: LostCatModalProps) {
  const [attempts, setAttempts] = useState(0);
  const required = 10;

  const handleAttempt = () => {
    const next = attempts + 1;
    setAttempts(next);
    if (next >= required) {
      onRecover();
    }
  };

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.8)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
    }}>
      <div style={{
        background: "#fff",
        borderRadius: 24,
        padding: 40,
        maxWidth: 400,
        width: "90%",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
      }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{"\uD83D\uDE3F"}</div>
        <h2 style={{
          fontSize: 22,
          fontWeight: "bold",
          color: "#333",
          marginBottom: 12,
          fontFamily: "Nunito, sans-serif",
        }}>
          {catName} Got Lost!
        </h2>
        <p style={{
          color: "#666",
          fontSize: 14,
          marginBottom: 24,
          fontFamily: "Nunito, sans-serif",
          lineHeight: 1.6,
        }}>
          Your cat got lost and was cold and hungry while you were away.
          You didn't return home before leaving!
        </p>

        <div style={{
          background: "#f5f5f5",
          borderRadius: 12,
          padding: 16,
          marginBottom: 20,
        }}>
          <p style={{
            fontSize: 13,
            color: "#555",
            marginBottom: 12,
            fontFamily: "Nunito, sans-serif",
          }}>
            To find your cat, call for them {required} times:
          </p>
          <div style={{
            display: "flex",
            justifyContent: "center",
            gap: 4,
            flexWrap: "wrap",
            marginBottom: 12,
          }}>
            {Array.from({ length: required }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: i < attempts ? "#FF8C00" : "#ddd",
                  transition: "background 0.3s ease",
                }}
              />
            ))}
          </div>
          <p style={{
            fontSize: 14,
            fontWeight: "bold",
            color: "#FF8C00",
            fontFamily: "Nunito, sans-serif",
          }}>
            {attempts}/{required}
          </p>
        </div>

        <button
          onClick={handleAttempt}
          disabled={attempts >= required || isRecovering}
          style={{
            width: "100%",
            padding: 14,
            borderRadius: 12,
            border: "none",
            background: attempts >= required
              ? "#4CAF50"
              : "linear-gradient(135deg, #FF8C00, #FF6B35)",
            color: "#fff",
            fontSize: 16,
            fontWeight: "bold",
            cursor: "pointer",
            fontFamily: "Nunito, sans-serif",
          }}
        >
          {isRecovering
            ? "Bringing kitty home..."
            : attempts >= required
            ? "Kitty found!"
            : `Call for ${catName}! (${attempts}/${required})`}
        </button>
      </div>
    </div>
  );
}
