import type { Currency, GearSet } from "@/lib/storage";

interface Props {
  currency: Currency;
  gear: GearSet;
  equipped: GearSet;
  onClose: () => void;
  onEquip: (key: keyof GearSet, equip: boolean) => void;
}

interface GearSlot { key: keyof GearSet; icon: string; name: string; desc: string; }

const GEAR_SLOTS: GearSlot[] = [
  { key: "helmet",    icon: "⛑️",  name: "Helmet",    desc: "Protects the noggin" },
  { key: "glasses",   icon: "🥽",  name: "Glasses",   desc: "Cat-eye vision" },
  { key: "necklace",  icon: "📿",  name: "Necklace",  desc: "Lucky charm" },
  { key: "wristband", icon: "💜",  name: "Wristband", desc: "Agility boost" },
  { key: "tunic",     icon: "👘",  name: "Tunic",     desc: "Light armour" },
  { key: "armor",     icon: "🛡️",  name: "Armor",     desc: "Heavy defence" },
  { key: "tailband",  icon: "🎀",  name: "Tailband",  desc: "Tail style" },
];

export function Inventory({ currency, gear, equipped, onClose, onEquip }: Props) {
  const ownedItems = GEAR_SLOTS.filter(g => gear[g.key]);
  const wornItems  = GEAR_SLOTS.filter(g => equipped[g.key]);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50,
      background: "rgba(0,0,0,0.88)", backdropFilter: "blur(10px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Nunito',sans-serif",
    }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background: "linear-gradient(135deg,#0d1117,#111827)",
        border: "1px solid rgba(255,255,255,0.12)", borderRadius: 24,
        padding: "20px 22px", color: "#fff",
        width: Math.min(window.innerWidth - 36, 440),
        maxWidth: "96vw", maxHeight: "88vh", overflowY: "auto",
      }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 19 }}>🎒 Inventory</h2>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>
              {ownedItems.length} owned · {wornItems.length} equipped · Q to close
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 10, color: "#fff", padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>✕</button>
        </div>

        {/* Currency */}
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 14, padding: "10px 14px", marginBottom: 16, display: "flex", justifyContent: "space-around" }}>
          <CurrencyCell icon="🪶" label="Feathers" count={currency.feathers} />
          <CurrencyCell icon="🐟" label="Goldfish"  count={currency.goldfish}  />
          <CurrencyCell icon="🧶" label="Cotton"    count={currency.cotton}    />
        </div>

        {/* === Wearables slot === */}
        <div style={{ marginBottom: 16 }}>
          <SectionLabel label="🐱 Wearables" sub="Currently on your cat" />
          {wornItems.length === 0 ? (
            <div style={{ textAlign: "center", padding: "14px 0", opacity: 0.4, fontSize: 12 }}>
              Nothing equipped yet — own an item and tap Equip
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {wornItems.map(slot => (
                <div key={slot.key} style={{
                  background: "rgba(136,255,204,0.12)", border: "1px solid rgba(136,255,204,0.4)",
                  borderRadius: 12, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8,
                }}>
                  <span style={{ fontSize: 22 }}>{slot.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{slot.name}</div>
                    <button
                      onClick={() => onEquip(slot.key, false)}
                      style={{ fontSize: 9, background: "rgba(255,80,80,0.3)", border: "none", borderRadius: 6, color: "#ffaaaa", padding: "2px 7px", cursor: "pointer", marginTop: 2 }}
                    >Unequip</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* === All gear items === */}
        <SectionLabel label="📦 Items" sub="Gear you own" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginTop: 8 }}>
          {GEAR_SLOTS.map(slot => (
            <GearSlotCard
              key={slot.key}
              icon={slot.icon} name={slot.name} desc={slot.desc}
              owned={gear[slot.key]} equipped={equipped[slot.key]}
              onEquip={(v) => onEquip(slot.key, v)}
            />
          ))}
          {/* Locked future slots */}
          {Array.from({ length: 5 }, (_, i) => (
            <div key={`lock${i}`} style={{
              background: "rgba(255,255,255,0.025)", border: "1px dashed rgba(255,255,255,0.08)",
              borderRadius: 12, padding: "10px 8px", textAlign: "center", opacity: 0.3,
            }}>
              <div style={{ fontSize: 24 }}>❓</div>
              <div style={{ fontSize: 10, marginTop: 4 }}>???</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, fontSize: 11, opacity: 0.35, textAlign: "center" }}>
          Buy gear at Market Bazaar · B to open shop
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ label, sub }: { label: string; sub: string }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
      <span style={{ fontSize: 13, fontWeight: 700 }}>{label}</span>
      <span style={{ fontSize: 10, opacity: 0.45 }}>{sub}</span>
    </div>
  );
}

function CurrencyCell({ icon, label, count }: { icon: string; label: string; count: number }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 22 }}>{icon}</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{count}</div>
      <div style={{ fontSize: 10, opacity: 0.5 }}>{label}</div>
    </div>
  );
}

function GearSlotCard({ icon, name, desc, owned, equipped: isEquipped, onEquip }: {
  icon: string; name: string; desc: string; owned: boolean; equipped: boolean;
  onEquip: (v: boolean) => void;
}) {
  return (
    <div style={{
      background: isEquipped
        ? "rgba(136,255,204,0.12)"
        : owned ? "rgba(100,160,255,0.1)" : "rgba(255,255,255,0.04)",
      border: isEquipped
        ? "1px solid rgba(136,255,204,0.45)"
        : owned ? "1px solid rgba(100,160,255,0.3)" : "1px solid rgba(255,255,255,0.07)",
      borderRadius: 12, padding: "10px 7px", textAlign: "center",
      opacity: owned ? 1 : 0.34,
      transition: "background 0.2s, border 0.2s",
    }}>
      <div style={{ fontSize: 24, marginBottom: 3 }}>{owned ? icon : "🔒"}</div>
      <div style={{ fontSize: 11, fontWeight: 700 }}>{name}</div>
      <div style={{ fontSize: 9, opacity: 0.5, marginTop: 2, lineHeight: 1.3 }}>{desc}</div>
      {owned && (
        <button
          onClick={() => onEquip(!isEquipped)}
          style={{
            marginTop: 6, fontSize: 9, padding: "3px 8px",
            background: isEquipped ? "rgba(255,80,80,0.3)" : "rgba(136,255,204,0.2)",
            border: `1px solid ${isEquipped ? "rgba(255,100,100,0.5)" : "rgba(136,255,204,0.4)"}`,
            borderRadius: 7, color: isEquipped ? "#ffaaaa" : "#88ffcc",
            cursor: "pointer", fontWeight: 700,
          }}
        >
          {isEquipped ? "Unequip" : "Equip"}
        </button>
      )}
    </div>
  );
}
