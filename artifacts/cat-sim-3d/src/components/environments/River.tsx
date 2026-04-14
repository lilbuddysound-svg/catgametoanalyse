import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function River({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng   = makeRng(Math.abs(tileX * 442019 + tileZ * 881023));
  const flowNS = rng.next() > 0.5;

  const WATER_W  = rng.range(28, 55);
  const bankH    = 2.2;

  const reeds = Array.from({ length: 25 }, () => ({
    x: offsetX + rng.range(-70, 70), z: offsetZ + rng.range(-70, 70),
    h: rng.range(3, 7), ry: rng.range(0, Math.PI * 2),
    onBank: rng.next() > 0.4,
  }));

  const rocks = Array.from({ length: 12 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    r: rng.range(0.8, 2.5), ry: rng.range(0, Math.PI),
  }));

  const ripples = Array.from({ length: 8 }, () => ({
    x: offsetX + (flowNS ? rng.range(-WATER_W * 0.4, WATER_W * 0.4) : rng.range(-60, 60)),
    z: offsetZ + (flowNS ? rng.range(-60, 60) : rng.range(-WATER_W * 0.4, WATER_W * 0.4)),
    r: rng.range(2, 5),
  }));

  const bankColor  = "#8a7a5a";
  const waterColor = "#2e6fa0";
  const reedColor  = "#6a8a40";
  const half       = 75;

  const bankLeft  = flowNS ? offsetX - WATER_W / 2 - 5 : offsetZ - WATER_W / 2 - 5;
  const bankRight = flowNS ? offsetX + WATER_W / 2 + 5 : offsetZ + WATER_W / 2 + 5;
  const sideW     = (150 - WATER_W) / 2 - 2;

  return (
    <group>
      {/* Water plane — sits just above ground, no physics, shared height = continuous */}
      <mesh position={[
        flowNS ? offsetX : offsetX,
        0.18,
        flowNS ? offsetZ : offsetZ,
      ]} receiveShadow>
        <boxGeometry args={[
          flowNS ? WATER_W : 152,
          0.22,
          flowNS ? 152 : WATER_W,
        ]} />
        <meshStandardMaterial color={waterColor} roughness={0.05} metalness={0.25} transparent opacity={0.85} />
      </mesh>

      {/* Shallow foam near banks */}
      <mesh position={[flowNS ? offsetX - WATER_W / 2 - 1 : offsetX, 0.12, flowNS ? offsetZ : offsetZ - WATER_W / 2 - 1]} receiveShadow>
        <boxGeometry args={[flowNS ? 3 : 152, 0.06, flowNS ? 152 : 3]} />
        <meshStandardMaterial color="#d8eef8" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      <mesh position={[flowNS ? offsetX + WATER_W / 2 + 1 : offsetX, 0.12, flowNS ? offsetZ : offsetZ + WATER_W / 2 + 1]} receiveShadow>
        <boxGeometry args={[flowNS ? 3 : 152, 0.06, flowNS ? 152 : 3]} />
        <meshStandardMaterial color="#d8eef8" transparent opacity={0.55} roughness={0.1} />
      </mesh>

      {/* Bank embankments (only on the two non-flow sides) */}
      {[[-1, 1], [1, 1]].map(([side], i) => {
        const bx = flowNS
          ? offsetX + side * (WATER_W / 2 + sideW / 2 + 2)
          : offsetX;
        const bz = flowNS
          ? offsetZ
          : offsetZ + side * (WATER_W / 2 + sideW / 2 + 2);
        return (
          <mesh key={`bank${i}`} position={[bx, bankH / 2 - 0.3, bz]} castShadow receiveShadow>
            <boxGeometry args={[
              flowNS ? sideW : 152,
              bankH,
              flowNS ? 152 : sideW,
            ]} />
            <meshStandardMaterial color={bankColor} roughness={0.95} />
          </mesh>
        );
      })}

      {/* Ripples (decorative white rings on water) */}
      {ripples.map((r, i) => (
        <mesh key={`rip${i}`} position={[r.x, 0.21, r.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r.r, r.r + 0.3, 12]} />
          <meshStandardMaterial color="#a8d8f0" transparent opacity={0.4} />
        </mesh>
      ))}

      {/* Reeds */}
      {reeds.map((r, i) => (
        <mesh key={`reed${i}`} position={[r.x, r.h / 2, r.z]} rotation={[0, r.ry, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, r.h, 5]} />
          <meshStandardMaterial color={reedColor} roughness={0.9} />
        </mesh>
      ))}

      {/* Rocks along banks */}
      {rocks.map((r, i) => (
        <mesh key={`rock${i}`} position={[r.x, r.r * 0.45, r.z]} rotation={[0, r.ry, 0]} castShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#7a7060" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}
