import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Towers({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 161803 + tileZ * 141421));
  const cx = offsetX, cz = offsetZ;

  const towers: Array<{ x: number; z: number; h: number; r: number; color: string }> = [];
  const platforms: Array<{ x: number; z: number; y: number; w: number; d: number; color: string }> = [];

  const numTowers = rng.int(5, 8);
  for (let i = 0; i < numTowers; i++) {
    const angle = (i / numTowers) * Math.PI * 2 + rng.range(0, 0.6);
    const dist = rng.range(18, 45);
    const h = rng.range(20, 60);
    towers.push({
      x: cx + Math.sin(angle) * dist,
      z: cz + Math.cos(angle) * dist,
      h,
      r: rng.range(3, 7),
      color: `hsl(${rng.int(0, 360)}, 40%, 35%)`,
    });
  }

  towers.push({ x: cx, z: cz, h: 70, r: 5, color: "#4a3a2a" });

  const spiralSteps = 22;
  for (let i = 0; i < spiralSteps; i++) {
    const angle = (i / spiralSteps) * Math.PI * 4;
    const dist = rng.range(6, 14);
    const y = (i / spiralSteps) * 65 + 2;
    platforms.push({
      x: cx + Math.sin(angle) * dist,
      z: cz + Math.cos(angle) * dist,
      y,
      w: rng.range(5, 10),
      d: rng.range(5, 10),
      color: `hsl(${200 + i * 3}, 50%, 40%)`,
    });
  }

  for (let t = 0; t < towers.length; t++) {
    const steps = rng.int(3, 7);
    for (let s = 0; s < steps; s++) {
      const y = ((s + 1) / (steps + 1)) * towers[t].h;
      const angle = s * 1.2 + rng.range(0, 0.5);
      platforms.push({
        x: towers[t].x + Math.sin(angle) * (towers[t].r + rng.range(3, 8)),
        z: towers[t].z + Math.cos(angle) * (towers[t].r + rng.range(3, 8)),
        y,
        w: rng.range(4, 9),
        d: rng.range(4, 9),
        color: `hsl(${rng.int(20, 200)}, 45%, 38%)`,
      });
    }
  }

  const bridgePairs: Array<[typeof towers[0], typeof towers[0]]> = [];
  for (let i = 0; i < towers.length - 1; i++) {
    if (rng.next() > 0.4) bridgePairs.push([towers[i], towers[i + 1]]);
  }

  return (
    <group>
      {towers.map((t, i) => (
        <group key={`t${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, t.h / 2, 0]} castShadow>
            <cylinderGeometry args={[t.r * 0.8, t.r, t.h, 9]} />
            <meshStandardMaterial color={t.color} roughness={0.8} />
          </mesh>
          <mesh position={[0, t.h + 3, 0]} castShadow>
            <coneGeometry args={[t.r * 1.3, 8, 9]} />
            <meshStandardMaterial color="#8b2222" roughness={0.7} />
          </mesh>
          <pointLight position={[0, t.h * 0.6, 0]} color="#ff8844" intensity={2} distance={30} decay={2} />
        </group>
      ))}
      {platforms.map((p, i) => (
        <mesh key={`p${i}`} position={[p.x, p.y, p.z]} castShadow>
          <boxGeometry args={[p.w, 1.2, p.d]} />
          <meshStandardMaterial color={p.color} roughness={0.8} />
        </mesh>
      ))}
      {bridgePairs.map(([a, b], i) => {
        const bridgeY = Math.min(a.h, b.h) * 0.6;
        const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
        const dx = b.x - a.x, dz = b.z - a.z;
        const length = Math.sqrt(dx * dx + dz * dz);
        const angle = Math.atan2(dx, dz);
        return (
          <mesh key={`br${i}`} position={[mx, bridgeY, mz]} rotation={[0, angle, 0]} castShadow>
            <boxGeometry args={[3, 1, length]} />
            <meshStandardMaterial color="#4a3a2a" roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}
