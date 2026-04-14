import { useState, useRef } from "react";

interface SetupScreenProps {
  onStart: (name: string, photoUrl: string) => void;
  isLoading: boolean;
}

export default function SetupScreen({ onStart, isLoading }: SetupScreenProps) {
  const [name, setName] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const maxSize = 256;
      const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressed = canvas.toDataURL("image/jpeg", 0.8);
      setPhotoPreview(compressed);
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  };

  const handleStart = () => {
    if (name.trim() && photoPreview) {
      onStart(name.trim(), photoPreview);
    }
  };

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      zIndex: 100,
    }}>
      <div style={{
        background: "rgba(255,255,255,0.95)",
        borderRadius: 24,
        padding: 40,
        maxWidth: 400,
        width: "90%",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
      }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>{"\uD83D\uDC31"}</div>
        <h1 style={{
          fontSize: 28,
          fontWeight: "bold",
          color: "#333",
          marginBottom: 4,
          fontFamily: "Nunito, sans-serif",
        }}>
          Cat Simulator
        </h1>
        <p style={{
          color: "#666",
          marginBottom: 24,
          fontSize: 14,
          fontFamily: "Nunito, sans-serif",
        }}>
          Be your cat. Shape the world. Come home.
        </p>

        <div style={{ marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Name your cat..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 12,
              border: "2px solid #e0e0e0",
              fontSize: 16,
              outline: "none",
              fontFamily: "Nunito, sans-serif",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: 120,
            height: 120,
            borderRadius: "50%",
            border: "3px dashed #ccc",
            margin: "0 auto 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            overflow: "hidden",
            background: photoPreview ? "transparent" : "#f5f5f5",
          }}
        >
          {photoPreview ? (
            <img src={photoPreview} alt="Cat" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ textAlign: "center", color: "#999", fontFamily: "Nunito, sans-serif" }}>
              <div style={{ fontSize: 32 }}>{"\uD83D\uDCF7"}</div>
              <div style={{ fontSize: 11 }}>Upload cat photo</div>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        <button
          onClick={handleStart}
          disabled={!name.trim() || !photoPreview || isLoading}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 12,
            border: "none",
            background: name.trim() && photoPreview
              ? "linear-gradient(135deg, #FF8C00, #FF6B35)"
              : "#ccc",
            color: "#fff",
            fontSize: 18,
            fontWeight: "bold",
            cursor: name.trim() && photoPreview ? "pointer" : "not-allowed",
            fontFamily: "Nunito, sans-serif",
            transition: "all 0.2s ease",
          }}
        >
          {isLoading ? "Starting..." : "Start Adventure!"}
        </button>

        <p style={{
          marginTop: 16,
          fontSize: 11,
          color: "#999",
          fontFamily: "Nunito, sans-serif",
        }}>
          Your cat spawns at your current GPS location.
          Explore the world, level up, and always come home!
        </p>
      </div>
    </div>
  );
}
