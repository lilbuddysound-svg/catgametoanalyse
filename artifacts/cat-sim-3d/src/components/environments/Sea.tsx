import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Sea({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 551023 + tileZ * 773041));

  const whitecaps = Array.from({ length: 18 }, () => ({
    x: offsetX + rng.range(-70, 70), z: offsetZ + rng.range(-70, 70),
    r: rng.range(2.5, 7), ry: rng.range(0, Math.PI * 2),
  }));

  const seafloorRocks = Array.from({ length: 6 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    r: rng.range(0.6, 2.2), ry: rng.range(0, Math.PI),
  }));

  const kelp = Array.from({ length: 14 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    h: rng.range(2, 6), ry: rng.range(0, Math.PI * 2), hue: rng.int(120, 170),
  }));

  return (
    <group>
      {/* Main water body — light blue, y=0.18 matches River for seamless connection */}
      <mesh position={[offsetX, 0.18, offsetZ]} receiveShadow>
        <boxGeometry args={[152, 0.28, 152]} />
        <meshStandardMaterial color="#7ac8e8" roughness={0.04} metalness={0.2} transparent opacity={0.86} />
      </mesh>

      {/* Shallow layer */}
      <mesh position={[offsetX, 0.04, offsetZ]} receiveShadow>
        <boxGeometry args={[152, 0.08, 152]} />
        <meshStandardMaterial color="#5ab0d8" roughness={0.1} transparent opacity={0.6} />
      </mesh>

      {/* Whitecaps */}
      {whitecaps.map((w, i) => (
        <mesh key={`wc${i}`} position={[w.x, 0.24, w.z]} rotation={[0, w.ry, 0]} scale={[1, 0.15, 1]}>
          <cylinderGeometry args={[w.r, w.r * 0.8, 0.12, 7]} />
          <meshLambertMaterial color="#e8f8ff" />
        </mesh>
      ))}

      {/* Seafloor rocks */}
      {seafloorRocks.map((r, i) => (
        <mesh key={`sfr${i}`} position={[r.x, r.r * 0.3, r.z]} rotation={[0, r.ry, 0]} receiveShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshLambertMaterial color="#5a7888" />
        </mesh>
      ))}

      {/* Kelp */}
      {kelp.map((k, i) => (
        <mesh key={`kelp${i}`} position={[k.x, k.h / 2, k.z]} rotation={[0, k.ry, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.1, k.h, 4]} />
          <meshLambertMaterial color={`hsl(${k.hue}, 55%, 28%)`} />
        </mesh>
      ))}
    </group>
  );
}
