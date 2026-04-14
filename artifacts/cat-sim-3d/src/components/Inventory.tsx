import type { Currency, GearSet } from "@/lib/storage";

interface Props {
  currency: Currency;
  gear: GearSet;
  onClose: () => void;
}

interface GearSlot {
  key: keyof GearSet;
  icon: string;
  name: string;
  desc: string;
}

const GEAR_SLOTS: GearSlot[] = [
  { key: "helmet",   icon: "⛑️",  name: "Helmet",    desc: "Protects the noggin" },
  { key: "glasses",  icon: "🥽",  name: "Glasses",   desc: "Cat-eye vision" },
  { key: "necklace", icon: "📿",  name: "Necklace",  desc: "Lucky charm" },
  { key: "wristband",icon: "💜",  name: "Wristband", desc: "Agility boost" },
  { key: "tunic",    icon: "👘",  name: "Tunic",     desc: "Light armour" },
  { key: "armor",    icon: "🛡️",  name: "Armor",     desc: "Heavy defence" },
  { key: "tailband", icon: "🎀",  name: "Tailband",  desc: "Tail style" },
];

const LOCKED_SLOTS = 5;

export function Inventory({ currency, gear, onClose }: Props) {
  const owned  = GEAR_SLOTS.filter(g => gear[g.key]).length;
  const total  = GEAR_SLOTS.length + LOCKED_SLOTS;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito',sans-serif",
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: "linear-gradient(135deg,#0d1117,#111827)",
        border: "1px solid rgba(255,255,255,0.12)", borderRadius: 24,
        padding: "24px 28px", color: "#fff",
        width: Math.min(window.innerWidth - 48, 420),
        maxWidth: "94vw",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20 }}>🎒 Inventory</h2>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>{owned}/{total} items · Q to close</div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 10, color: "#fff", padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>✕</button>
        </div>

        {/* Currency */}
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 14, padding: "12px 16px", marginBottom: 18, display: "flex", justifyContent: "space-around" }}>
          <CurrencyCell icon="🪶" label="Feathers" count={currency.feathers} />
          <CurrencyCell icon="🐟" label="Goldfish"  count={currency.goldfish}  />
          <CurrencyCell icon="🧶" label="Cotton"    count={currency.cotton}    />
        </div>

        {/* Grid — 3 columns × 4 rows = 12 slots */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
          {GEAR_SLOTS.map(slot => (
            <ItemSlot
              key={slot.key}
              icon={slot.icon} name={slot.name} desc={slot.desc}
              owned={gear[slot.key]}
            />
          ))}
          {Array.from({ length: LOCKED_SLOTS }, (_, i) => (
            <LockedSlot key={`lock${i}`} />
          ))}
        </div>

        <div style={{ marginTop: 14, fontSize: 11, opacity: 0.4, textAlign: "center" }}>
          Buy gear at Market Bazaar · B to open shop
        </div>
      </div>
    </div>
  );
}

function CurrencyCell({ icon, label, count }: { icon: string; label: string; count: number }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>{count}</div>
      <div style={{ fontSize: 10, opacity: 0.5 }}>{label}</div>
    </div>
  );
}

function ItemSlot({ icon, name, desc, owned }: { icon: string; name: string; desc: string; owned: boolean }) {
  return (
    <div style={{
      background: owned ? "rgba(100,160,255,0.12)" : "rgba(255,255,255,0.04)",
      border: owned ? "1px solid rgba(100,160,255,0.35)" : "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12, padding: "10px 8px", textAlign: "center",
      opacity: owned ? 1 : 0.38,
    }}>
      <div style={{ fontSize: 26, marginBottom: 4 }}>{owned ? icon : "🔒"}</div>
      <div style={{ fontSize: 11, fontWeight: 700 }}>{name}</div>
      <div style={{ fontSize: 9, opacity: 0.55, marginTop: 2, lineHeight: 1.3 }}>{desc}</div>
      {owned && <div style={{ fontSize: 8, marginTop: 4, color: "#88ffcc", fontWeight: 700 }}>EQUIPPED</div>}
    </div>
  );
}

function LockedSlot() {
  return (
    <div style={{
      background: "rgba(255,255,255,0.025)",
      border: "1px dashed rgba(255,255,255,0.08)",
      borderRadius: 12, padding: "10px 8px", textAlign: "center",
      opacity: 0.35,
    }}>
      <div style={{ fontSize: 26, marginBottom: 4 }}>❓</div>
      <div style={{ fontSize: 11, fontWeight: 700 }}>???</div>
      <div style={{ fontSize: 9, opacity: 0.5, marginTop: 2 }}>Coming soon</div>
    </div>
  );
}
