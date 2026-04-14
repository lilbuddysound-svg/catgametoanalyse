import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Plains({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 321097 + tileZ * 1600019));

  const hills = Array.from({ length: 6 }, () => ({
    x: offsetX + rng.range(-55, 55), z: offsetZ + rng.range(-55, 55),
    r: rng.range(14, 30), h: rng.range(6, 18),
    hue: rng.int(90, 130),
  }));

  const tallGrass = Array.from({ length: 40 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    h: rng.range(2, 5), ry: rng.range(0, Math.PI * 2),
  }));

  const boulders = Array.from({ length: 6 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    r: rng.range(2, 6), ry: rng.range(0, Math.PI),
  }));

  const flowers = Array.from({ length: 60 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    hue: rng.int(0, 360), r: rng.range(0.35, 0.7),
  }));

  const treeGroves = Array.from({ length: 4 }, () => ({
    x: offsetX + rng.range(-55, 55), z: offsetZ + rng.range(-55, 55),
    count: rng.int(2, 5), spread: rng.range(5, 12),
    h: rng.range(10, 20), r: rng.range(4, 9), hue: rng.int(95, 130),
  }));

  return (
    <group>
      {hills.map((h, i) => (
        <group key={`h${i}`}>
          <mesh position={[h.x, h.h * 0.38, h.z]} castShadow receiveShadow>
            <sphereGeometry args={[h.r, 11, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={`hsl(${h.hue}, 55%, 38%)`} roughness={0.95} />
          </mesh>
          <mesh position={[h.x, h.h * 0.65, h.z]} castShadow>
            <sphereGeometry args={[h.r * 0.6, 9, 7, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={`hsl(${h.hue}, 60%, 42%)`} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {treeGroves.flatMap((g, gi) =>
        Array.from({ length: g.count }, (_, j) => {
          const grng = makeRng(gi * 100 + j * 77);
          const gx = g.x + grng.range(-g.spread, g.spread);
          const gz = g.z + grng.range(-g.spread, g.spread);
          const h = g.h * grng.range(0.7, 1.3);
          const r = g.r * grng.range(0.7, 1.2);
          return (
            <group key={`grove${gi}-${j}`} position={[gx, 0, gz]}>
              <mesh position={[0, h * 0.28, 0]} castShadow>
                <cylinderGeometry args={[0.7, 1.2, h * 0.55, 7]} />
                <meshStandardMaterial color="#4a2808" roughness={0.9} />
              </mesh>
              <mesh position={[0, h * 0.75, 0]} castShadow>
                <coneGeometry args={[r, h * 0.65, 7]} />
                <meshStandardMaterial color={`hsl(${g.hue}, 55%, 30%)`} roughness={0.85} />
              </mesh>
              <mesh position={[0, h * 1.1, 0]} castShadow>
                <coneGeometry args={[r * 0.6, h * 0.45, 7]} />
                <meshStandardMaterial color={`hsl(${g.hue}, 60%, 36%)`} roughness={0.8} />
              </mesh>
            </group>
          );
        })
      )}

      {boulders.map((r, i) => (
        <mesh key={`b${i}`} position={[r.x, r.r * 0.5, r.z]} rotation={[0, r.ry, 0]} castShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#888877" roughness={1} />
        </mesh>
      ))}

      {tallGrass.map((g, i) => (
        <mesh key={`tg${i}`} position={[g.x, g.h / 2, g.z]} rotation={[0, g.ry, 0]} castShadow>
          <boxGeometry args={[0.25, g.h, 0.25]} />
          <meshStandardMaterial color={`hsl(${110 + Math.sin(i) * 20}, 55%, 40%)`} roughness={0.9} />
        </mesh>
      ))}

      {flowers.map((f, i) => (
        <mesh key={`f${i}`} position={[f.x, f.r * 0.8, f.z]}>
          <sphereGeometry args={[f.r, 5, 4]} />
          <meshStandardMaterial color={`hsl(${f.hue}, 80%, 65%)`} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
