import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Park({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 330097 + tileZ * 229073));

  const trees = Array.from({ length: 18 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    h: rng.range(8, 20), r: rng.range(4, 8), hue: rng.int(95, 130),
    hasFlower: rng.next() > 0.6,
  }));

  const benches = Array.from({ length: 5 }, () => ({
    x: offsetX + rng.range(-60, 60), z: offsetZ + rng.range(-60, 60),
    ry: rng.range(0, Math.PI * 2),
  }));

  const flowers = Array.from({ length: 80 }, () => ({
    x: offsetX + rng.range(-70, 70), z: offsetZ + rng.range(-70, 70),
    hue: rng.int(0, 360), r: rng.range(0.3, 0.7),
  }));

  const pathsNS = rng.next() > 0.5;
  const pondSize = rng.range(8, 18);
  const pondX  = offsetX + rng.range(-40, 40);
  const pondZ  = offsetZ + rng.range(-40, 40);

  const bushes = Array.from({ length: 12 }, () => ({
    x: offsetX + rng.range(-68, 68), z: offsetZ + rng.range(-68, 68),
    r: rng.range(1.5, 3.5), h: rng.range(1.5, 3), hue: rng.int(95, 130),
  }));

  const pathColor  = "#c8c0b0";
  const bushColor  = "#3a6a20";

  return (
    <group>
      {/* Central path */}
      <mesh position={[offsetX, 0.06, offsetZ]} receiveShadow>
        <boxGeometry args={[pathsNS ? 5 : 152, 0.07, pathsNS ? 152 : 5]} />
        <meshStandardMaterial color={pathColor} roughness={0.92} />
      </mesh>
      <mesh position={[offsetX, 0.06, offsetZ]} receiveShadow>
        <boxGeometry args={[pathsNS ? 152 : 5, 0.07, pathsNS ? 5 : 152]} />
        <meshStandardMaterial color={pathColor} roughness={0.92} />
      </mesh>

      {/* Pond */}
      <mesh position={[pondX, 0.15, pondZ]} receiveShadow>
        <cylinderGeometry args={[pondSize, pondSize * 1.15, 0.25, 16]} />
        <meshStandardMaterial color="#3a78a8" roughness={0.05} metalness={0.3} transparent opacity={0.82} />
      </mesh>
      <mesh position={[pondX, 0.1, pondZ]} receiveShadow>
        <cylinderGeometry args={[pondSize + 1.5, pondSize + 2.5, 0.3, 16]} />
        <meshStandardMaterial color="#6a9870" roughness={0.85} />
      </mesh>

      {/* Trees */}
      {trees.map((t, i) => (
        <group key={`tree${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h * 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.55, 1.0, t.h * 0.55, 7]} />
            <meshStandardMaterial color="#4a2808" roughness={0.92} />
          </mesh>
          <mesh position={[0, t.h * 0.72, 0]} castShadow>
            <sphereGeometry args={[t.r, 10, 8]} />
            <meshStandardMaterial color={`hsl(${t.hue}, 52%, 32%)`} roughness={0.88} />
          </mesh>
          {t.hasFlower && (
            <mesh position={[0, t.h * 0.78, 0]} castShadow>
              <sphereGeometry args={[t.r * 0.55, 8, 6]} />
              <meshStandardMaterial color={`hsl(${(t.hue + 180) % 360}, 75%, 65%)`} roughness={0.7} />
            </mesh>
          )}
        </group>
      ))}

      {/* Bushes */}
      {bushes.map((b, i) => (
        <mesh key={`bush${i}`} position={[b.x, b.h / 2, b.z]} castShadow>
          <sphereGeometry args={[b.r, 7, 5]} />
          <meshStandardMaterial color={`hsl(${b.hue}, 55%, 30%)`} roughness={0.9} />
        </mesh>
      ))}

      {/* Benches */}
      {benches.map((bn, i) => (
        <group key={`bench${i}`} position={[bn.x, 0, bn.z]} rotation={[0, bn.ry, 0]}>
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[3.2, 0.2, 0.9]} />
            <meshStandardMaterial color="#8b6344" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.3, -0.35]} castShadow>
            <boxGeometry args={[3.2, 0.85, 0.2]} />
            <meshStandardMaterial color="#8b6344" roughness={0.85} />
          </mesh>
          {[[-1.3, 0], [1.3, 0]].map(([lx], li) => (
            <mesh key={`leg${li}`} position={[lx, 0.42, 0]} castShadow>
              <boxGeometry args={[0.2, 0.85, 0.8]} />
              <meshStandardMaterial color="#7a5535" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Flowers */}
      {flowers.map((f, i) => (
        <mesh key={`fl${i}`} position={[f.x, f.r * 0.8, f.z]}>
          <sphereGeometry args={[f.r, 5, 4]} />
          <meshStandardMaterial color={`hsl(${f.hue}, 80%, 65%)`} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}
