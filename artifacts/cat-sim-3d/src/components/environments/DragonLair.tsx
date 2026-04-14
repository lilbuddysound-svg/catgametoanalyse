import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function DragonLair({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 333331 + tileZ * 700013));
  const cx = offsetX, cz = offsetZ;
  const rocks = Array.from({ length: 18 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    s: rng.range(4, 18), ry: rng.range(0, Math.PI),
  }));
  const firePits = Array.from({ length: 5 }, () => ({
    x: cx + rng.range(-40, 40), z: cz + rng.range(-40, 40),
  }));
  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.x, r.s / 2, r.z]}
          rotation={[rng.range(-0.4, 0.4), r.ry, rng.range(-0.4, 0.4)]} castShadow>
          <dodecahedronGeometry args={[r.s * 0.7, 0]} />
          <meshStandardMaterial color={`hsl(0, 20%, ${rng.int(18, 38)}%)`} roughness={1} />
        </mesh>
      ))}
      <mesh position={[cx, 2, cz]} castShadow>
        <sphereGeometry args={[18, 9, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2a1010" roughness={1} side={2} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={`s${i}`} position={[cx + Math.sin(angle) * 25, rng.range(10, 40), cz + Math.cos(angle) * 25]}
            rotation={[rng.range(-0.5, 0.5), angle, rng.range(-0.5, 0.5)]} castShadow>
            <coneGeometry args={[rng.range(2, 6), rng.range(15, 40), 5]} />
            <meshStandardMaterial color={`hsl(0, 25%, ${rng.int(15, 35)}%)`} roughness={1} />
          </mesh>
        );
      })}
      {firePits.map((f, i) => (
        <group key={`f${i}`} position={[f.x, 0.5, f.z]}>
          <mesh castShadow>
            <cylinderGeometry args={[3.5, 3, 1.5, 8]} />
            <meshStandardMaterial color="#333" roughness={0.9} />
          </mesh>
          <pointLight color="#ff4400" intensity={8} distance={30} decay={2} position={[0, 3, 0]} />
          <mesh position={[0, 2.5, 0]}>
            <coneGeometry args={[2, 6, 5]} />
            <meshStandardMaterial color="#ff6600" emissive="#ff4400" emissiveIntensity={2} transparent opacity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
