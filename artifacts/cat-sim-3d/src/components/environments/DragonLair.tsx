import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function DragonLair({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 333331 + tileZ * 700013));
  const cx = offsetX, cz = offsetZ;

  const volcanicSpires = Array.from({ length: 14 }, () => ({
    x: cx + rng.range(-68, 68), z: cz + rng.range(-68, 68),
    h: rng.range(20, 60), r: rng.range(3, 10), lean: rng.range(-0.3, 0.3),
  }));

  const lavaPools = Array.from({ length: 5 }, () => ({
    x: cx + rng.range(-50, 50), z: cz + rng.range(-50, 50),
    r: rng.range(4, 12),
  }));

  const firePillars = Array.from({ length: 7 }, () => ({
    x: cx + rng.range(-55, 55), z: cz + rng.range(-55, 55),
    h: rng.range(8, 22),
  }));

  const boneSegments = [
    { x: cx - 30, z: cz + 10, r: 8, h: 10 },
    { x: cx - 15, z: cz + 5,  r: 6, h: 8  },
    { x: cx,      z: cz,      r: 10, h: 12 },
    { x: cx + 18, z: cz - 8,  r: 7, h: 9  },
    { x: cx + 35, z: cz - 18, r: 5, h: 7  },
  ];

  const craterwallH = 18;
  const craterAngles = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);

  return (
    <group>
      {craterAngles.map((a, i) => (
        <mesh key={`cw${i}`}
          position={[cx + Math.sin(a) * 28, craterwallH / 2, cz + Math.cos(a) * 28]}
          castShadow>
          <boxGeometry args={[6, craterwallH, 8]} />
          <meshStandardMaterial color={`hsl(0, 18%, ${rng.int(10, 22)}%)`} roughness={1} />
        </mesh>
      ))}

      <mesh position={[cx, 0.4, cz]} receiveShadow>
        <cylinderGeometry args={[22, 26, 1, 18]} />
        <meshStandardMaterial color="#cc2200" emissive="#aa1100" emissiveIntensity={1.5} roughness={0.4} />
      </mesh>
      <pointLight position={[cx, 4, cz]} color="#ff3300" intensity={20} distance={60} decay={2} />

      {lavaPools.map((l, i) => (
        <group key={`lp${i}`}>
          <mesh position={[l.x, 0.3, l.z]} receiveShadow>
            <cylinderGeometry args={[l.r * 0.9, l.r, 0.6, 12]} />
            <meshStandardMaterial color="#ff4400" emissive="#ff2200" emissiveIntensity={2} roughness={0.3} />
          </mesh>
          <pointLight position={[l.x, 2, l.z]} color="#ff4400" intensity={6} distance={30} decay={2} />
        </group>
      ))}

      {volcanicSpires.map((s, i) => (
        <mesh key={`sp${i}`}
          position={[s.x, s.h * 0.45, s.z]}
          rotation={[s.lean, rng.range(0, Math.PI), rng.range(-0.2, 0.2)]}
          castShadow>
          <coneGeometry args={[s.r, s.h, 6]} />
          <meshStandardMaterial color={`hsl(5, 25%, ${rng.int(12, 28)}%)`} roughness={1} />
        </mesh>
      ))}

      {boneSegments.map((b, i) => (
        <group key={`bone${i}`}>
          <mesh position={[b.x, b.h / 2, b.z]} castShadow>
            <sphereGeometry args={[b.r, 8, 8]} />
            <meshStandardMaterial color="#c8bea8" roughness={0.7} />
          </mesh>
          {i < boneSegments.length - 1 && (
            <mesh position={[b.x + 8, 6, b.z]}
              rotation={[0, 0, Math.PI / 4]} castShadow>
              <cylinderGeometry args={[1.5, 2, 18, 7]} />
              <meshStandardMaterial color="#c0b8a0" roughness={0.7} />
            </mesh>
          )}
        </group>
      ))}

      {firePillars.map((f, i) => (
        <group key={`fp${i}`} position={[f.x, 0, f.z]}>
          <mesh position={[0, f.h / 2, 0]} castShadow>
            <coneGeometry args={[2.5, f.h, 6]} />
            <meshStandardMaterial color="#ff5500" emissive="#ff3300" emissiveIntensity={1.5} transparent opacity={0.85} />
          </mesh>
          <pointLight color="#ff4400" intensity={5} distance={25} decay={2} position={[0, f.h * 0.5, 0]} />
        </group>
      ))}
    </group>
  );
}
