import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Forest({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 999983 + tileZ * 100003));

  const ancients = Array.from({ length: 10 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    h: rng.range(42, 80), r: rng.range(10, 20), trunkR: rng.range(2.5, 5),
    hue: rng.int(100, 145),
  }));

  const saplings = Array.from({ length: 14 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    h: rng.range(12, 28), r: rng.range(4, 9), hue: rng.int(95, 140),
  }));

  const boulders = Array.from({ length: 8 }, () => ({
    x: offsetX + rng.range(-62, 62), z: offsetZ + rng.range(-62, 62),
    s: rng.range(3, 8), ry: rng.range(0, Math.PI),
  }));

  const fallenLogs = Array.from({ length: 3 }, () => ({
    x: offsetX + rng.range(-55, 55), z: offsetZ + rng.range(-55, 55),
    len: rng.range(18, 35), r: rng.range(1.5, 3.5), ry: rng.range(0, Math.PI),
  }));

  const fireflies = Array.from({ length: 8 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    y: rng.range(4, 20), hue: rng.int(60, 140),
  }));

  const hills = Array.from({ length: 5 }, () => ({
    x: offsetX + rng.range(-50, 50), z: offsetZ + rng.range(-50, 50),
    r: rng.range(15, 30), h: rng.range(6, 16),
  }));

  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={`hill${i}`} position={[h.x, h.h * 0.35, h.z]} castShadow receiveShadow>
          <sphereGeometry args={[h.r, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#1a3a14" roughness={1} />
        </mesh>
      ))}

      {ancients.map((t, i) => (
        <group key={`a${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.32, 0]} castShadow>
            <cylinderGeometry args={[t.trunkR * 0.7, t.trunkR, t.h * 0.65, 9]} />
            <meshStandardMaterial color="#2a1806" roughness={0.95} />
          </mesh>
          <mesh position={[0, t.h * 0.72, 0]} castShadow>
            <coneGeometry args={[t.r, t.h * 0.65, 8]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 55%, 18%)`} roughness={0.85} />
          </mesh>
          <mesh position={[0, t.h * 1.08, 0]} castShadow>
            <coneGeometry args={[t.r * 0.7, t.h * 0.5, 8]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 60%, 22%)`} roughness={0.85} />
          </mesh>
          <mesh position={[0, t.h * 1.38, 0]} castShadow>
            <coneGeometry args={[t.r * 0.4, t.h * 0.35, 7]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 65%, 27%)`} roughness={0.8} />
          </mesh>
          <pointLight color="#204808" intensity={0.5} distance={25} decay={2} position={[0, t.h * 0.4, 0]} />
        </group>
      ))}

      {saplings.map((t, i) => (
        <group key={`s${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.8, 1.3, t.h * 0.55, 7]} />
            <meshStandardMaterial color="#3a2008" roughness={0.9} />
          </mesh>
          <mesh position={[0, t.h * 0.75, 0]} castShadow>
            <coneGeometry args={[t.r, t.h * 0.7, 7]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 55%, 20%)`} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {boulders.map((r, i) => (
        <mesh key={`b${i}`} position={[r.x, r.s * 0.4, r.z]} rotation={[0, r.ry, 0]} castShadow>
          <dodecahedronGeometry args={[r.s, 0]} />
          <meshStandardMaterial color="#404030" roughness={1} />
        </mesh>
      ))}

      {fallenLogs.map((l, i) => (
        <mesh key={`l${i}`} position={[l.x, l.r * 0.6, l.z]} rotation={[0, l.ry, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[l.r, l.r * 1.2, l.len, 8]} />
          <meshStandardMaterial color="#3a2008" roughness={1} />
        </mesh>
      ))}

      {fireflies.map((f, i) => (
        <pointLight key={`ff${i}`} color={`hsl(${f.hue}, 100%, 70%)`}
          intensity={2} distance={12} decay={2}
          position={[f.x, f.y, f.z]} />
      ))}
    </group>
  );
}
