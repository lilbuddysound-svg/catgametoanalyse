import type { Currency, GearSet } from "@/lib/storage";

interface Props {
  currency: Currency;
  gear: GearSet;
  equipped: GearSet;
  onClose: () => void;
  onEquip: (key: keyof GearSet, equip: boolean) => void;
}

interface GearSlot { key: keyof GearSet; icon: string; name: string; desc: string; bodyZone: string }

const GEAR_SLOTS: GearSlot[] = [
  { key: "helmet",    icon: "⛑️",  name: "Helmet",    desc: "Protects the noggin",  bodyZone: "head"  },
  { key: "glasses",   icon: "🥽",  name: "Glasses",   desc: "Cat-eye vision",        bodyZone: "head"  },
  { key: "necklace",  icon: "📿",  name: "Necklace",  desc: "Lucky charm",           bodyZone: "neck"  },
  { key: "wristband", icon: "💜",  name: "Wristband", desc: "Agility boost",         bodyZone: "paw"   },
  { key: "tunic",     icon: "👘",  name: "Tunic",     desc: "Light armour",          bodyZone: "body"  },
  { key: "armor",     icon: "🛡️",  name: "Armor",     desc: "Heavy defence",         bodyZone: "body"  },
  { key: "tailband",  icon: "🎀",  name: "Tailband",  desc: "Tail style",            bodyZone: "tail"  },
];

// Body slot positions in the silhouette diagram (% from top-left of silhouette box)
const BODY_SLOT_POS: Record<string, { x: number; y: number }> = {
  head:  { x: 50, y: 8  },
  neck:  { x: 50, y: 26 },
  body:  { x: 50, y: 46 },
  paw:   { x: 82, y: 54 },
  tail:  { x: 18, y: 72 },
};

export function Inventory({ currency, gear, equipped, onClose, onEquip }: Props) {
  const ownedItems = GEAR_SLOTS.filter(g => gear[g.key]);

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
        width: Math.min(window.innerWidth - 36, 480),
        maxWidth: "96vw", maxHeight: "90vh", overflowY: "auto",
      }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 19 }}>🎒 Backpack</h2>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>
              {ownedItems.length} owned · Q to close
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 10, color: "#fff", padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>✕</button>
        </div>

        {/* Currency */}
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 14, padding: "10px 14px", marginBottom: 18, display: "flex", justifyContent: "space-around" }}>
          <CurrencyCell icon="🪶" label="Feathers" count={currency.feathers} />
          <CurrencyCell icon="🐟" label="Goldfish"  count={currency.goldfish}  />
          <CurrencyCell icon="🧶" label="Cotton"    count={currency.cotton}    />
        </div>

        {/* ===== WEARABLE BODY MAP ===== */}
        <div style={{ marginBottom: 18 }}>
          <SectionLabel label="🐱 Wearable Slots" sub="Tap a slot to equip / unequip" />
          <div style={{ display: "flex", gap: 14, marginTop: 10, alignItems: "flex-start" }}>

            {/* Cat silhouette + slots */}
            <div style={{
              position: "relative", width: 112, height: 170, flexShrink: 0,
              background: "rgba(255,255,255,0.04)", borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.1)",
            }}>
              {/* Simple cat outline */}
              <svg viewBox="0 0 112 170" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.18 }}>
                {/* head */}
                <ellipse cx="56" cy="26" rx="18" ry="18" fill="#aaa" />
                {/* ears */}
                <polygon points="42,12 36,1 50,10" fill="#aaa" />
                <polygon points="70,12 76,1 62,10" fill="#aaa" />
                {/* neck */}
                <rect x="49" y="42" width="14" height="12" rx="4" fill="#aaa" />
                {/* body */}
                <ellipse cx="56" cy="92" rx="22" ry="36" fill="#aaa" />
                {/* tail */}
                <path d="M 36 118 Q 16 130 22 150 Q 28 162 38 158" stroke="#aaa" strokeWidth="6" fill="none" strokeLinecap="round" />
                {/* front paws */}
                <ellipse cx="82" cy="118" rx="10" ry="7" fill="#aaa" />
                <ellipse cx="30" cy="118" rx="10" ry="7" fill="#aaa" />
              </svg>

              {/* Slot buttons over silhouette */}
              {GEAR_SLOTS.map(slot => {
                const pos    = BODY_SLOT_POS[slot.bodyZone];
                const isEq   = equipped[slot.key];
                const owned  = gear[slot.key];
                // For body zone, only show one slot per zone (first owned wins visual position)
                // For duplicate body slots (tunic+armor), offset slightly
                const dupIdx = GEAR_SLOTS.filter(s => s.bodyZone === slot.bodyZone).indexOf(slot);
                const xOff   = dupIdx === 1 ? 18 : dupIdx === 0 && GEAR_SLOTS.filter(s => s.bodyZone === slot.bodyZone).length > 1 ? -14 : 0;
                return (
                  <button
                    key={slot.key}
                    onClick={() => owned && onEquip(slot.key, !isEq)}
                    title={`${slot.name}: ${slot.desc}`}
                    style={{
                      position: "absolute",
                      left:   `calc(${pos.x}% + ${xOff}px - 14px)`,
                      top:    `calc(${pos.y}% - 14px)`,
                      width: 28, height: 28, borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14,
                      background: isEq
                        ? "rgba(136,255,180,0.28)"
                        : owned ? "rgba(80,130,255,0.2)" : "rgba(255,255,255,0.05)",
                      border: isEq
                        ? "2px solid rgba(136,255,180,0.7)"
                        : owned ? "1.5px solid rgba(100,160,255,0.5)" : "1.5px dashed rgba(255,255,255,0.15)",
                      cursor: owned ? "pointer" : "default",
                      boxShadow: isEq ? "0 0 8px rgba(136,255,180,0.4)" : "none",
                      transition: "all 0.18s ease",
                    }}
                  >
                    {owned ? (isEq ? slot.icon : "🔓") : "🔒"}
                  </button>
                );
              })}
            </div>

            {/* Right: legend list */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              {GEAR_SLOTS.map(slot => {
                const owned = gear[slot.key];
                const isEq  = equipped[slot.key];
                return (
                  <div key={slot.key} style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "5px 10px", borderRadius: 10,
                    background: isEq ? "rgba(136,255,180,0.1)" : owned ? "rgba(80,130,255,0.07)" : "rgba(255,255,255,0.02)",
                    border: isEq ? "1px solid rgba(136,255,180,0.3)" : owned ? "1px solid rgba(80,130,255,0.2)" : "1px solid rgba(255,255,255,0.06)",
                    opacity: owned ? 1 : 0.4,
                  }}>
                    <span style={{ fontSize: 18 }}>{owned ? slot.icon : "🔒"}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, lineHeight: 1.2 }}>{slot.name}</div>
                      <div style={{ fontSize: 9, opacity: 0.5, lineHeight: 1.3 }}>{slot.desc}</div>
                    </div>
                    {owned && (
                      <button
                        onClick={() => onEquip(slot.key, !isEq)}
                        style={{
                          fontSize: 9, padding: "3px 9px",
                          background: isEq ? "rgba(255,80,80,0.25)" : "rgba(136,255,180,0.18)",
                          border: `1px solid ${isEq ? "rgba(255,100,100,0.45)" : "rgba(136,255,180,0.4)"}`,
                          borderRadius: 7, color: isEq ? "#ffaaaa" : "#88ffcc",
                          cursor: "pointer", fontWeight: 700,
                          fontFamily: "'Nunito',sans-serif",
                          flexShrink: 0,
                        }}
                      >
                        {isEq ? "Unequip" : "Equip"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* === All gear grid === */}
        <SectionLabel label="📦 Item Storage" sub="All gear you own" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7, marginTop: 8 }}>
          {GEAR_SLOTS.map(slot => (
            <GearSlotCard
              key={slot.key}
              icon={slot.icon} name={slot.name}
              owned={gear[slot.key]} equipped={equipped[slot.key]}
              onEquip={(v) => onEquip(slot.key, v)}
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <div key={`lock${i}`} style={{
              background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.07)",
              borderRadius: 10, padding: "9px 6px", textAlign: "center", opacity: 0.25,
            }}>
              <div style={{ fontSize: 20 }}>❓</div>
              <div style={{ fontSize: 9, marginTop: 3 }}>???</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14, fontSize: 11, opacity: 0.3, textAlign: "center" }}>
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

function GearSlotCard({ icon, name, owned, equipped: isEquipped, onEquip }: {
  icon: string; name: string; owned: boolean; equipped: boolean;
  onEquip: (v: boolean) => void;
}) {
  return (
    <div style={{
      background: isEquipped
        ? "rgba(136,255,204,0.12)"
        : owned ? "rgba(100,160,255,0.1)" : "rgba(255,255,255,0.03)",
      border: isEquipped
        ? "1px solid rgba(136,255,204,0.45)"
        : owned ? "1px solid rgba(100,160,255,0.3)" : "1px solid rgba(255,255,255,0.07)",
      borderRadius: 10, padding: "9px 5px", textAlign: "center",
      opacity: owned ? 1 : 0.3,
      transition: "background 0.2s, border 0.2s",
    }}>
      <div style={{ fontSize: 22, marginBottom: 3 }}>{owned ? icon : "🔒"}</div>
      <div style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.2 }}>{name}</div>
      {owned && (
        <button
          onClick={() => onEquip(!isEquipped)}
          style={{
            marginTop: 5, fontSize: 8, padding: "2px 7px",
            background: isEquipped ? "rgba(255,80,80,0.3)" : "rgba(136,255,204,0.2)",
            border: `1px solid ${isEquipped ? "rgba(255,100,100,0.5)" : "rgba(136,255,204,0.4)"}`,
            borderRadius: 6, color: isEquipped ? "#ffaaaa" : "#88ffcc",
            cursor: "pointer", fontWeight: 700, fontFamily: "'Nunito',sans-serif",
          }}
        >
          {isEquipped ? "Remove" : "Equip"}
        </button>
      )}
    </div>
  );
}
