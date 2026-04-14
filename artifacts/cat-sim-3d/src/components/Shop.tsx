import type { Currency, GearSet } from "@/lib/storage";

export interface ShopItem {
  key: keyof GearSet;
  name: string; emoji: string; desc: string;
  cost: Partial<Currency>;
}

export const SHOP_ITEMS: ShopItem[] = [
  { key: "helmet",   name: "Helmet",   emoji: "⛑️",  desc: "Solid head protection",     cost: { feathers: 10 } },
  { key: "glasses",  name: "Glasses",  emoji: "🥽",  desc: "Crystal-clear vision",      cost: { feathers: 8 } },
  { key: "necklace", name: "Necklace", emoji: "📿",  desc: "Shimmering charm",          cost: { goldfish: 5 } },
  { key: "wristband",name: "Wristband",emoji: "💜",  desc: "Paw protector",             cost: { feathers: 6 } },
  { key: "tunic",    name: "Tunic",    emoji: "👘",  desc: "Silky soft garment",        cost: { feathers: 12, cotton: 3 } },
  { key: "armor",    name: "Armor",    emoji: "🛡️", desc: "Full battle protection",    cost: { feathers: 15, goldfish: 5, cotton: 5 } },
  { key: "tailband", name: "Tailband", emoji: "🎀",  desc: "Elegant tail decoration",  cost: { cotton: 8 } },
];

function canAfford(currency: Currency, cost: Partial<Currency>): boolean {
  return (
    (currency.feathers >= (cost.feathers ?? 0)) &&
    (currency.goldfish  >= (cost.goldfish  ?? 0)) &&
    (currency.cotton    >= (cost.cotton    ?? 0))
  );
}

function CostBadge({ cost }: { cost: Partial<Currency> }) {
  const parts: string[] = [];
  if (cost.feathers) parts.push(`${cost.feathers} 🪶`);
  if (cost.goldfish)  parts.push(`${cost.goldfish} 🐟`);
  if (cost.cotton)    parts.push(`${cost.cotton} 🧶`);
  return <span style={{ fontSize: 12, opacity: 0.85 }}>{parts.join("  ")}</span>;
}

interface Props {
  currency: Currency;
  gear: GearSet;
  onBuy: (item: ShopItem) => void;
  onClose: () => void;
}

export function Shop({ currency, gear, onBuy, onClose }: Props) {
  const overlay: React.CSSProperties = {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.72)", zIndex: 50,
    display: "flex", alignItems: "center", justifyContent: "center",
    backdropFilter: "blur(8px)",
  };
  const panel: React.CSSProperties = {
    background: "linear-gradient(135deg,#1a1230 0%,#0d1a2a 100%)",
    border: "1px solid rgba(255,200,100,0.3)", borderRadius: 22,
    padding: "28px 32px", minWidth: 360, maxWidth: 480,
    color: "#fff", fontFamily: "'Nunito',sans-serif",
    boxShadow: "0 8px 48px rgba(0,0,0,0.7)",
  };

  return (
    <div style={overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={panel}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>🛒 Market Shop</div>
            <div style={{ fontSize: 12, opacity: 0.65, marginTop: 3 }}>Buy gear with your collected treasures</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: 22, cursor: "pointer", opacity: 0.7 }}>✕</button>
        </div>

        {/* Currency bar */}
        <div style={{ display: "flex", gap: 16, marginBottom: 20, padding: "10px 16px", background: "rgba(255,255,255,0.06)", borderRadius: 12 }}>
          <span style={{ fontSize: 14 }}>🪶 {currency.feathers}</span>
          <span style={{ fontSize: 14 }}>🐟 {currency.goldfish}</span>
          <span style={{ fontSize: 14 }}>🧶 {currency.cotton}</span>
        </div>

        {/* Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 360, overflowY: "auto" }}>
          {SHOP_ITEMS.map(item => {
            const owned    = gear[item.key];
            const afford   = canAfford(currency, item.cost);
            return (
              <div key={item.key} style={{
                display: "flex", alignItems: "center", gap: 14,
                background: owned ? "rgba(80,255,120,0.08)" : "rgba(255,255,255,0.05)",
                border: owned ? "1px solid rgba(80,255,120,0.3)" : "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12, padding: "12px 14px",
              }}>
                <span style={{ fontSize: 26 }}>{item.emoji}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                  <div style={{ fontSize: 11, opacity: 0.6 }}>{item.desc}</div>
                  {!owned && <CostBadge cost={item.cost} />}
                  {owned && <span style={{ fontSize: 11, color: "#88ff99" }}>✓ Owned</span>}
                </div>
                {!owned && (
                  <button onClick={() => onBuy(item)} disabled={!afford} style={{
                    padding: "7px 14px", borderRadius: 10, border: "none",
                    background: afford ? "linear-gradient(135deg,#ff8c20,#ffd020)" : "rgba(255,255,255,0.12)",
                    color: afford ? "#1a0a00" : "rgba(255,255,255,0.35)",
                    fontWeight: 700, fontSize: 13, cursor: afford ? "pointer" : "not-allowed",
                    fontFamily: "'Nunito',sans-serif",
                  }}>Buy</button>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 16, fontSize: 11, opacity: 0.45, textAlign: "center" }}>
          Collect feathers 🪶 from birds • goldfish 🐟 from water • cotton 🧶 from meadows
        </div>
      </div>
    </div>
  );
}
