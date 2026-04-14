import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function SpaceStation({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 444443 + tileZ * 600011));
  const cx = offsetX, cz = offsetZ;

  const craters = Array.from({ length: 10 }, () => ({
    x: cx + rng.range(-62, 62), z: cz + rng.range(-62, 62),
    r: rng.range(5, 16), depth: rng.range(2, 5),
  }));

  const monoliths = Array.from({ length: 6 }, () => ({
    x: cx + rng.range(-55, 55), z: cz + rng.range(-55, 55),
    h: rng.range(20, 50), w: rng.range(3, 6), d: rng.range(1.5, 3),
    hue: rng.pick([200, 240, 180, 280]),
    ry: rng.range(0, Math.PI),
  }));

  const energyPillars = Array.from({ length: 5 }, (_, i) => ({
    x: cx + Math.sin((i / 5) * Math.PI * 2) * 35,
    z: cz + Math.cos((i / 5) * Math.PI * 2) * 35,
    h: rng.range(25, 45),
    hue: rng.pick([180, 200, 240, 280]),
  }));

  const floatingRocks = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-55, 55), z: cz + rng.range(-55, 55),
    y: rng.range(12, 35), r: rng.range(2, 7),
  }));

  const antennae = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-60, 60), z: cz + rng.range(-60, 60),
    h: rng.range(8, 20), ry: rng.range(0, Math.PI * 2),
  }));

  return (
    <group>
      <mesh position={[cx, 0.15, cz]} receiveShadow>
        <cylinderGeometry args={[65, 68, 0.6, 24]} />
        <meshStandardMaterial color="#1c1c2c" roughness={0.6} metalness={0.4} />
      </mesh>

      {craters.map((c, i) => (
        <group key={`cr${i}`}>
          <mesh position={[c.x, -c.depth * 0.3, c.z]}>
            <cylinderGeometry args={[c.r * 0.85, c.r, c.depth, 14]} />
            <meshStandardMaterial color="#0e0e1c" roughness={0.8} />
          </mesh>
          <mesh position={[c.x, -c.depth * 0.05, c.z]}>
            <torusGeometry args={[c.r * 1.05, c.depth * 0.4, 5, 18]} />
            <meshStandardMaterial color="#252535" roughness={0.85} />
          </mesh>
        </group>
      ))}

      <mesh position={[cx, 22, cz]} castShadow>
        <sphereGeometry args={[18, 16, 16]} />
        <meshStandardMaterial color="#7a8eaa" roughness={0.25} metalness={0.85} />
      </mesh>
      {[0, 1, 2, 3].map(i => {
        const a = (i / 4) * Math.PI * 2;
        return (
          <group key={`arm${i}`} position={[cx + Math.sin(a) * 36, 22, cz + Math.cos(a) * 36]}>
            <mesh castShadow>
              <torusGeometry args={[7, 1.5, 7, 18]} />
              <meshStandardMaterial color="#5a7090" roughness={0.3} metalness={0.9} />
            </mesh>
            <mesh>
              <boxGeometry args={[1.2, 1.2, 32]} />
              <meshStandardMaterial color="#455a70" roughness={0.3} metalness={0.85} />
            </mesh>
          </group>
        );
      })}
      <pointLight position={[cx, 22, cz]} color="#4060ff" intensity={10} distance={80} decay={2} />

      {monoliths.map((m, i) => (
        <group key={`mono${i}`} position={[m.x, 0, m.z]} rotation={[0, m.ry, 0]}>
          <mesh position={[0, m.h / 2, 0]} castShadow>
            <boxGeometry args={[m.w, m.h, m.d]} />
            <meshStandardMaterial color="#080814" roughness={0.2} metalness={0.9} />
          </mesh>
          {Array.from({ length: 4 }, (_, j) => (
            <mesh key={j} position={[0, m.h * 0.2 + j * m.h * 0.2, m.d / 2 + 0.05]}>
              <boxGeometry args={[m.w * 0.7, 0.4, 0.1]} />
              <meshStandardMaterial
                color={`hsl(${m.hue}, 100%, 60%)`}
                emissive={`hsl(${m.hue}, 100%, 45%)`}
                emissiveIntensity={2.5} roughness={0.05} />
            </mesh>
          ))}
          <pointLight color={`hsl(${m.hue}, 100%, 70%)`} intensity={3} distance={30} decay={2}
            position={[0, m.h * 0.6, 0]} />
        </group>
      ))}

      {energyPillars.map((p, i) => (
        <group key={`ep${i}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.6, 0.9, p.h, 6]} />
            <meshStandardMaterial
              color={`hsl(${p.hue}, 100%, 65%)`}
              emissive={`hsl(${p.hue}, 100%, 50%)`}
              emissiveIntensity={2} transparent opacity={0.8} roughness={0.05} />
          </mesh>
          <pointLight color={`hsl(${p.hue}, 100%, 70%)`} intensity={5} distance={40} decay={2}
            position={[0, p.h * 0.6, 0]} />
        </group>
      ))}

      {floatingRocks.map((r, i) => (
        <mesh key={`fr${i}`} position={[r.x, r.y, r.z]} castShadow>
          <dodecahedronGeometry args={[r.r, 0]} />
          <meshStandardMaterial color="#2a2a3a" roughness={0.9} metalness={0.1} />
        </mesh>
      ))}

      {antennae.map((a, i) => (
        <group key={`ant${i}`} position={[a.x, 0, a.z]} rotation={[0, a.ry, 0]}>
          <mesh position={[0, a.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.45, a.h, 6]} />
            <meshStandardMaterial color="#445566" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, a.h + 0.6, 0]}>
            <sphereGeometry args={[0.8, 8, 8]} />
            <meshStandardMaterial color="#88aaff" emissive="#4466ff" emissiveIntensity={1.5} roughness={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
