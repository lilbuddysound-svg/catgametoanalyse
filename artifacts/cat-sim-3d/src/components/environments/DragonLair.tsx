import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function DragonLair({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 333331 + tileZ * 700013));
  const cx = offsetX, cz = offsetZ;

  const volcanicSpires = Array.from({ length: 10 }, () => ({
    x: cx + rng.range(-68, 68), z: cz + rng.range(-68, 68),
    h: rng.range(20, 60), r: rng.range(3, 10), lean: rng.range(-0.3, 0.3),
  }));

  const lavaPools = Array.from({ length: 4 }, () => ({
    x: cx + rng.range(-50, 50), z: cz + rng.range(-50, 50),
    r: rng.range(4, 12),
  }));

  const boneSegments = [
    { x: cx - 30, z: cz + 10, r: 8, h: 10 },
    { x: cx - 15, z: cz + 5,  r: 6, h: 8  },
    { x: cx,      z: cz,      r: 10, h: 12 },
    { x: cx + 18, z: cz - 8,  r: 7, h: 9  },
    { x: cx + 35, z: cz - 18, r: 5, h: 7  },
  ];

  const craterwallH = 18;
  const craterAngles = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);

  return (
    <group>
      {craterAngles.map((a, i) => (
        <mesh key={`cw${i}`}
          position={[cx + Math.sin(a) * 28, craterwallH / 2, cz + Math.cos(a) * 28]}
          castShadow>
          <boxGeometry args={[6, craterwallH, 8]} />
          <meshLambertMaterial color={`hsl(0, 18%, ${rng.int(10, 22)}%)`} />
        </mesh>
      ))}

      {/* Lava floor — glows via bright colour only, no pointLight */}
      <mesh position={[cx, 0.4, cz]} receiveShadow>
        <cylinderGeometry args={[22, 26, 1, 16]} />
        <meshStandardMaterial color="#cc2200" emissive="#aa1100" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>

      {lavaPools.map((l, i) => (
        <mesh key={`lp${i}`} position={[l.x, 0.3, l.z]} receiveShadow>
          <cylinderGeometry args={[l.r * 0.9, l.r, 0.6, 10]} />
          <meshStandardMaterial color="#ff4400" emissive="#cc2200" emissiveIntensity={0.5} roughness={0.3} />
        </mesh>
      ))}

      {volcanicSpires.map((s, i) => (
        <mesh key={`sp${i}`}
          position={[s.x, s.h * 0.45, s.z]}
          rotation={[s.lean, rng.range(0, Math.PI), rng.range(-0.2, 0.2)]}
          castShadow>
          <coneGeometry args={[s.r, s.h, 5]} />
          <meshLambertMaterial color={`hsl(5, 25%, ${rng.int(12, 28)}%)`} />
        </mesh>
      ))}

      {boneSegments.map((b, i) => (
        <group key={`bone${i}`}>
          <mesh position={[b.x, b.h / 2, b.z]} castShadow>
            <sphereGeometry args={[b.r, 7, 7]} />
            <meshLambertMaterial color="#c8bea8" />
          </mesh>
          {i < boneSegments.length - 1 && (
            <mesh position={[b.x + 8, 6, b.z]} rotation={[0, 0, Math.PI / 4]} castShadow>
              <cylinderGeometry args={[1.5, 2, 18, 6]} />
              <meshLambertMaterial color="#c0b8a0" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
