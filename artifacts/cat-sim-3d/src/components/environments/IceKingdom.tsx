import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function IceKingdom({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 987643 + tileZ * 1000003));
  const cx = offsetX, cz = offsetZ;

  const crystalClusters = Array.from({ length: 14 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    count: rng.int(3, 7),
    baseH: rng.range(18, 55), baseR: rng.range(2, 8),
  }));

  const fortressWalls = [
    { x: cx - 32, z: cz,     len: 64, axis: "x", h: 28 },
    { x: cx + 32, z: cz,     len: 64, axis: "x", h: 28 },
    { x: cx,      z: cz - 32, len: 68, axis: "z", h: 28 },
    { x: cx,      z: cz + 32, len: 68, axis: "z", h: 28 },
  ];

  const fortressTowers = [
    [cx - 32, cz - 32], [cx + 32, cz - 32],
    [cx - 32, cz + 32], [cx + 32, cz + 32],
  ];

  const iceColumns = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-28, 28), z: cz + rng.range(-28, 28),
    h: rng.range(30, 55), r: rng.range(2, 5),
  }));

  return (
    <group>
      <mesh position={[cx, 0.2, cz]} receiveShadow>
        <cylinderGeometry args={[60, 64, 0.8, 24]} />
        <meshStandardMaterial color="#d8f0ff" roughness={0.05} metalness={0.3} transparent opacity={0.8} />
      </mesh>

      {fortressWalls.map((w, i) => (
        <mesh key={`wall${i}`}
          position={[w.x, w.h / 2, w.z]}
          castShadow>
          <boxGeometry args={w.axis === "x" ? [3, w.h, w.len] : [w.len, w.h, 3]} />
          <meshStandardMaterial color="#c8e8f8" roughness={0.08} metalness={0.2} transparent opacity={0.88} />
        </mesh>
      ))}

      {fortressTowers.map(([tx, tz], i) => (
        <group key={`tower${i}`} position={[tx as number, 0, tz as number]}>
          <mesh position={[0, 20, 0]} castShadow>
            <cylinderGeometry args={[5, 6, 40, 8]} />
            <meshStandardMaterial color="#b0d8f0" roughness={0.06} metalness={0.3} transparent opacity={0.9} />
          </mesh>
          <mesh position={[0, 44, 0]} castShadow>
            <coneGeometry args={[7, 14, 8]} />
            <meshStandardMaterial color="#88c8f0" roughness={0.05} metalness={0.4} transparent opacity={0.85} />
          </mesh>
          <pointLight color="#80d0ff" intensity={3} distance={35} decay={2} position={[0, 28, 0]} />
        </group>
      ))}

      {crystalClusters.map((cluster, ci) => {
        const clusterRng = makeRng(ci * 77 + cluster.x * 13);
        return Array.from({ length: cluster.count }, (_, j) => {
          const ox = clusterRng.range(-4, 4);
          const oz = clusterRng.range(-4, 4);
          const h = cluster.baseH * clusterRng.range(0.5, 1.2);
          const r = cluster.baseR * clusterRng.range(0.4, 1.0);
          const tilt = clusterRng.range(-0.25, 0.25);
          return (
            <group key={`cc${ci}-${j}`}
              position={[cluster.x + ox, 0, cluster.z + oz]}
              rotation={[tilt, clusterRng.range(0, Math.PI * 2), tilt]}>
              <mesh position={[0, h * 0.4, 0]} castShadow>
                <coneGeometry args={[r, h, 5]} />
                <meshStandardMaterial color="#b8e8ff" roughness={0.04} metalness={0.1} transparent opacity={0.82} />
              </mesh>
              <mesh position={[0, -h * 0.12, 0]} castShadow>
                <coneGeometry args={[r * 0.55, h * 0.38, 5]} rotation={[Math.PI, 0, 0]} />
                <meshStandardMaterial color="#88ccf0" roughness={0.04} transparent opacity={0.65} />
              </mesh>
            </group>
          );
        });
      })}

      {iceColumns.map((c, i) => (
        <group key={`ic${i}`} position={[c.x, 0, c.z]}>
          <mesh position={[0, c.h / 2, 0]} castShadow>
            <cylinderGeometry args={[c.r * 0.8, c.r, c.h, 6]} />
            <meshStandardMaterial color="#cceeff" roughness={0.06} metalness={0.15} transparent opacity={0.78} />
          </mesh>
          <pointLight color="#a0e8ff" intensity={1.5} distance={22} decay={2} position={[0, c.h * 0.5, 0]} />
        </group>
      ))}
    </group>
  );
}
