import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Sea({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 551023 + tileZ * 773041));

  const whitecaps = Array.from({ length: 22 }, () => ({
    x: offsetX + rng.range(-70, 70), z: offsetZ + rng.range(-70, 70),
    r: rng.range(2.5, 7), ry: rng.range(0, Math.PI * 2),
  }));

  const seafloorRocks = Array.from({ length: 8 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    r: rng.range(0.6, 2.2), ry: rng.range(0, Math.PI),
  }));

  const bubbles = Array.from({ length: 14 }, () => ({
    x: offsetX + rng.range(-70, 70), z: offsetZ + rng.range(-70, 70),
    r: rng.range(0.2, 0.7),
  }));

  const kelp = Array.from({ length: 18 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    h: rng.range(2, 6), ry: rng.range(0, Math.PI * 2), hue: rng.int(120, 170),
  }));

  return (
    <group>
      {/* Main water body — full tile, same y=0.18 as River for seamless connection */}
      <mesh position={[offsetX, 0.18, offsetZ]} receiveShadow>
        <boxGeometry args={[152, 0.28, 152]} />
        <meshStandardMaterial color="#1a4a80" roughness={0.04} metalness={0.3} transparent opacity={0.88} />
      </mesh>

      {/* Deeper water layer (darker, below) */}
      <mesh position={[offsetX, 0.04, offsetZ]} receiveShadow>
        <boxGeometry args={[152, 0.08, 152]} />
        <meshStandardMaterial color="#0a2050" roughness={0.1} transparent opacity={0.7} />
      </mesh>

      {/* Whitecaps / wave crests */}
      {whitecaps.map((w, i) => (
        <mesh key={`wc${i}`} position={[w.x, 0.24, w.z]} rotation={[0, w.ry, 0]} scale={[1, 0.15, 1]}>
          <cylinderGeometry args={[w.r, w.r * 0.8, 0.12, 8]} />
          <meshStandardMaterial color="#e8f4ff" transparent opacity={0.65} roughness={0.05} />
        </mesh>
      ))}

      {/* Seafloor rocks (visible through water) */}
      {seafloorRocks.map((r, i) => (
        <mesh key={`sfr${i}`} position={[r.x, r.r * 0.3, r.z]} rotation={[0, r.ry, 0]} receiveShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#3a5060" roughness={0.9} />
        </mesh>
      ))}

      {/* Kelp / sea plants */}
      {kelp.map((k, i) => (
        <mesh key={`kelp${i}`} position={[k.x, k.h / 2, k.z]} rotation={[0, k.ry, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.1, k.h, 5]} />
          <meshStandardMaterial color={`hsl(${k.hue}, 55%, 28%)`} roughness={0.9} />
        </mesh>
      ))}

      {/* Bubble clusters */}
      {bubbles.map((b, i) => (
        <mesh key={`bub${i}`} position={[b.x, 0.22, b.z]}>
          <sphereGeometry args={[b.r, 5, 4]} />
          <meshStandardMaterial color="#c8e8ff" transparent opacity={0.35} roughness={0.05} metalness={0.2} />
        </mesh>
      ))}
    </group>
  );
}
