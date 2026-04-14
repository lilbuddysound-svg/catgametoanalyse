import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function MushroomLand({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 222221 + tileZ * 800017));
  const cx = offsetX, cz = offsetZ;

  const giantShrooms = Array.from({ length: 6 }, () => ({
    x: cx + rng.range(-60, 60), z: cz + rng.range(-60, 60),
    h: rng.range(35, 70), r: rng.range(16, 32),
    hue: rng.int(0, 360), lean: rng.range(-0.12, 0.12),
  }));

  const medShrooms = Array.from({ length: 10 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    h: rng.range(12, 28), r: rng.range(6, 14), hue: rng.int(0, 360),
  }));

  const tinyShrooms = Array.from({ length: 14 }, () => ({
    x: cx + rng.range(-68, 68), z: cz + rng.range(-68, 68),
    h: rng.range(2, 6), r: rng.range(1, 3.5), hue: rng.int(0, 360),
  }));

  const hills = Array.from({ length: 4 }, () => ({
    x: cx + rng.range(-45, 45), z: cz + rng.range(-45, 45),
    r: rng.range(12, 22), h: rng.range(5, 12),
  }));

  return (
    <group>
      {hills.map((h, i) => (
        <mesh key={`hll${i}`} position={[h.x, h.h * 0.38, h.z]}>
          <sphereGeometry args={[h.r, 7, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshLambertMaterial color="#2a0a3a" />
        </mesh>
      ))}

      {giantShrooms.map((s, i) => (
        <group key={`g${i}`} position={[s.x, 0, s.z]} rotation={[s.lean, rng.range(0, Math.PI * 2), 0]}>
          <mesh position={[0, s.h * 0.42, 0]} castShadow>
            <cylinderGeometry args={[2, 4, s.h * 0.85, 7]} />
            <meshLambertMaterial color="#f8f0e0" />
          </mesh>
          <mesh position={[0, s.h * 0.88, 0]} castShadow>
            <sphereGeometry args={[s.r, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshLambertMaterial color={`hsl(${s.hue}, 85%, 48%)`} />
          </mesh>
        </group>
      ))}

      {medShrooms.map((s, i) => (
        <group key={`m${i}`} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.6, s.h * 0.8, 6]} />
            <meshLambertMaterial color="#ede8d8" />
          </mesh>
          <mesh position={[0, s.h * 0.86, 0]} castShadow>
            <sphereGeometry args={[s.r, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshLambertMaterial color={`hsl(${s.hue}, 80%, 52%)`} />
          </mesh>
        </group>
      ))}

      {tinyShrooms.map((s, i) => (
        <group key={`t${i}`} position={[s.x, 0, s.z]}>
          <mesh position={[0, s.h * 0.4, 0]}>
            <cylinderGeometry args={[0.3, 0.55, s.h * 0.8, 5]} />
            <meshLambertMaterial color="#f0ead8" />
          </mesh>
          <mesh position={[0, s.h * 0.9, 0]}>
            <sphereGeometry args={[s.r, 6, 5, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshLambertMaterial color={`hsl(${s.hue}, 80%, 55%)`} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
