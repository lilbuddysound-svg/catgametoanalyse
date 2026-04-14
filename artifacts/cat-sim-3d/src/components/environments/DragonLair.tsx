import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function DragonLair({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 333331 + tileZ * 700013));
  const cx = offsetX, cz = offsetZ;
  const rocks = Array.from({ length: 14 }, (_, i) => ({
    x: cx + rng.range(-22, 22), z: cz + rng.range(-22, 22),
    sx: rng.range(2, 6), sy: rng.range(1, 5), sz: rng.range(2, 6),
    ry: rng.range(0, Math.PI),
  }));
  const firePits = Array.from({ length: 3 }, (_, i) => ({
    x: cx + rng.range(-15, 15), z: cz + rng.range(-15, 15),
  }));
  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, r.sy / 2, r.z]} rotation={[rng.range(-0.3, 0.3), r.ry, rng.range(-0.3, 0.3)]} castShadow>
          <dodecahedronGeometry args={[Math.max(r.sx, r.sy, r.sz) / 2 * 0.8, 0]} />
          <meshStandardMaterial color={`hsl(0, 20%, ${rng.int(20, 40)}%)`} roughness={1} />
        </mesh>
      ))}
      <mesh position={[cx, 0.5, cz]} castShadow>
        <sphereGeometry args={[6, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2a1010" roughness={1} side={2} />
      </mesh>
      {firePits.map((f, i) => (
        <group key={`f${i}`} position={[f.x, 0.2, f.z]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.2, 1, 0.5, 8]} />
            <meshStandardMaterial color="#333" roughness={0.9} />
          </mesh>
          <pointLight color="#ff4400" intensity={3} distance={10} decay={2} position={[0, 1, 0]} />
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[0.6, 2, 5]} />
            <meshStandardMaterial color="#ff6600" emissive="#ff4400" emissiveIntensity={2} transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
