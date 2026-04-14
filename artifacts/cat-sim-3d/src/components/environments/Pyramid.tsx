import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Pyramid({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 666613 + tileZ * 400009));
  const cx = offsetX, cz = offsetZ;
  const small1 = [cx - 14 + rng.range(-3, 3), cz - 14 + rng.range(-3, 3)];
  const small2 = [cx + 14 + rng.range(-3, 3), cz + 14 + rng.range(-3, 3)];
  return (
    <group>
      <mesh position={[cx, 0, cz]} castShadow>
        <coneGeometry args={[14, 18, 4]} />
        <meshStandardMaterial color="#c8a84b" roughness={0.9} />
      </mesh>
      <mesh position={[small1[0], 0, small1[1]]} castShadow>
        <coneGeometry args={[7, 9, 4]} />
        <meshStandardMaterial color="#c8a84b" roughness={0.9} />
      </mesh>
      <mesh position={[small2[0], 0, small2[1]]} castShadow>
        <coneGeometry args={[5, 7, 4]} />
        <meshStandardMaterial color="#c8a84b" roughness={0.9} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[cx + rng.range(-20, 20), 0.5, cz + rng.range(-20, 20)]} castShadow>
          <boxGeometry args={[rng.range(0.8, 1.5), 1, rng.range(0.8, 1.5)]} />
          <meshStandardMaterial color="#b8925a" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}
