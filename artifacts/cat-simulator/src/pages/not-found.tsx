import { Link } from "wouter";

export default function NotFound() {
  return (
    <div style={{
      position: "fixed",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    }}>
      <div style={{ textAlign: "center", color: "#fff" }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{"\uD83D\uDC31"}</div>
        <h1 style={{ fontSize: 32, fontWeight: "bold", marginBottom: 8, fontFamily: "Nunito, sans-serif" }}>
          Lost Cat!
        </h1>
        <p style={{ fontSize: 16, opacity: 0.8, marginBottom: 24, fontFamily: "Nunito, sans-serif" }}>
          This page wandered off somewhere...
        </p>
        <Link href="/">
          <span style={{
            background: "rgba(255,255,255,0.2)",
            border: "2px solid rgba(255,255,255,0.4)",
            borderRadius: 12,
            padding: "12px 24px",
            color: "#fff",
            textDecoration: "none",
            fontSize: 16,
            fontFamily: "Nunito, sans-serif",
            cursor: "pointer",
          }}>
            Go Home
          </span>
        </Link>
      </div>
    </div>
  );
}
