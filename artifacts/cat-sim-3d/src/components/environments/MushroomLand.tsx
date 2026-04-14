import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MushroomLand({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 222221 + tileZ * 800017));
  const cx = offsetX, cz = offsetZ;

  const giantShrooms = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-60, 60), z: cz + rng.range(-60, 60),
    h: rng.range(35, 70), r: rng.range(16, 32),
    hue: rng.int(0, 360), lean: rng.range(-0.12, 0.12),
  }));

  const medShrooms = Array.from({ length: 12 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    h: rng.range(12, 28), r: rng.range(6, 14), hue: rng.int(0, 360),
  }));

  const tinyShrooms = Array.from({ length: 20 }, () => ({
    x: cx + rng.range(-68, 68), z: cz + rng.range(-68, 68),
    h: rng.range(2, 6), r: rng.range(1, 3.5), hue: rng.int(0, 360),
  }));

  const glowRings = Array.from({ length: 10 }, () => ({
    x: cx + rng.range(-60, 60), z: cz + rng.range(-60, 60),
    r: rng.range(3, 10), hue: rng.int(0, 360),
  }));

  const spores = Array.from({ length: 18 }, () => ({
    x: cx + rng.range(-62, 62), z: cz + rng.range(-62, 62),
    y: rng.range(8, 30), r: rng.range(0.4, 1.2), hue: rng.int(0, 360),
  }));

  const hills = Array.from({ length: 4 }, () => ({
    x: cx + rng.range(-45, 45), z: cz + rng.range(-45, 45),
    r: rng.range(12, 22), h: rng.range(5, 12),
  }));

  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={`hll${i}`} position={[h.x, h.h * 0.38, h.z]}>
          <sphereGeometry args={[h.r, 9, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2a0a3a" roughness={1} />
        </mesh>
      ))}

      {glowRings.map((g, i) => (
        <group key={`gr${i}`}>
          <mesh position={[g.x, 0.15, g.z]}>
            <torusGeometry args={[g.r, 0.35, 5, 20]} />
            <meshStandardMaterial
              color={`hsl(${g.hue}, 100%, 65%)`}
              emissive={`hsl(${g.hue}, 100%, 50%)`}
              emissiveIntensity={2.5} roughness={0.1} />
          </mesh>
          <pointLight color={`hsl(${g.hue}, 100%, 70%)`} intensity={2.5} distance={18} decay={2}
            position={[g.x, 1.5, g.z]} />
        </group>
      ))}

      {giantShrooms.map((s, i) => (
        <group key={`g${i}`} position={[s.x, 0, s.z]} rotation={[s.lean, rng.range(0, Math.PI * 2), 0]}>
          <mesh position={[0, s.h * 0.42, 0]} castShadow>
            <cylinderGeometry args={[2, 4, s.h * 0.85, 9]} />
            <meshStandardMaterial color="#f8f0e0" roughness={0.7} />
          </mesh>
          <mesh position={[0, s.h * 0.88, 0]} castShadow>
            <sphereGeometry args={[s.r, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 85%, 48%)`} roughness={0.55} />
          </mesh>
          <mesh position={[0, s.h * 0.84, 0]} castShadow>
            <sphereGeometry args={[s.r * 0.98, 14, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.08]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 85%, 40%)`} roughness={0.6} />
          </mesh>
          {Array.from({ length: rng.int(5, 10) }, (_, j) => (
            <mesh key={j}
              position={[rng.range(-s.r * 0.6, s.r * 0.6), s.h * 0.82, rng.range(-s.r * 0.6, s.r * 0.6)]}
              castShadow>
              <sphereGeometry args={[rng.range(0.8, 2.5), 7, 7]} />
              <meshStandardMaterial color="white" roughness={0.6} />
            </mesh>
          ))}
          <pointLight color={`hsl(${s.hue}, 100%, 65%)`} intensity={4} distance={45} decay={2}
            position={[0, s.h * 0.6, 0]} />
        </group>
      ))}

      {medShrooms.map((s, i) => (
        <group key={`m${i}`} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.6, s.h * 0.8, 8]} />
            <meshStandardMaterial color="#ede8d8" roughness={0.8} />
          </mesh>
          <mesh position={[0, s.h * 0.86, 0]} castShadow>
            <sphereGeometry args={[s.r, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 52%)`} roughness={0.6} />
          </mesh>
          <pointLight color={`hsl(${s.hue}, 100%, 70%)`} intensity={1.5} distance={20} decay={2}
            position={[0, s.h * 0.5, 0]} />
        </group>
      ))}

      {tinyShrooms.map((s, i) => (
        <group key={`t${i}`} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.55, s.h * 0.8, 6]} />
            <meshStandardMaterial color="#f0ead8" roughness={0.8} />
          </mesh>
          <mesh position={[0, s.h * 0.9, 0]} castShadow>
            <sphereGeometry args={[s.r, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={`hsl(${s.hue}, 80%, 55%)`} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {spores.map((s, i) => (
        <group key={`sp${i}`} position={[s.x, s.y, s.z]}>
          <mesh>
            <sphereGeometry args={[s.r, 6, 6]} />
            <meshStandardMaterial
              color={`hsl(${s.hue}, 100%, 70%)`}
              emissive={`hsl(${s.hue}, 100%, 55%)`}
              emissiveIntensity={1.5} transparent opacity={0.6} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
