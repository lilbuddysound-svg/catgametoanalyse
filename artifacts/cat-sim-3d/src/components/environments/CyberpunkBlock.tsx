import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function CyberpunkBlock({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 111109 + tileZ * 900019));
  const cx = offsetX, cz = offsetZ;

  const skyscrapers = Array.from({ length: 12 }, () => ({
    x: cx + rng.range(-62, 62), z: cz + rng.range(-62, 62),
    w: rng.range(10, 20), d: rng.range(10, 20), h: rng.range(55, 120),
    hue: rng.pick([180, 290, 60, 330, 200]),
    stripeCount: rng.int(8, 22),
  }));

  const hoverBridges = Array.from({ length: 4 }, () => ({
    x: cx + rng.range(-40, 40), z: cz + rng.range(-40, 40),
    y: rng.range(20, 55), len: rng.range(30, 55),
    hue: rng.pick([180, 290, 60, 330]),
    rot: rng.range(0, Math.PI),
  }));

  const holoSigns = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-60, 60), z: cz + rng.range(-60, 60),
    y: rng.range(10, 35), w: rng.range(6, 15), h: rng.range(3, 8),
    hue: rng.pick([180, 290, 60, 330, 0, 120]),
    ry: rng.range(0, Math.PI * 2),
  }));

  const groundGlowStrips = Array.from({ length: 16 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    len: rng.range(8, 25), ry: rng.range(0, Math.PI),
    hue: rng.pick([180, 290, 60, 330]),
  }));

  return (
    <group>
      {groundGlowStrips.map((g, i) => (
        <mesh key={`gs${i}`} position={[g.x, 0.08, g.z]} rotation={[0, g.ry, 0]}>
          <boxGeometry args={[0.4, 0.15, g.len]} />
          <meshStandardMaterial
            color={`hsl(${g.hue}, 100%, 60%)`}
            emissive={`hsl(${g.hue}, 100%, 45%)`}
            emissiveIntensity={2.5} roughness={0.1} />
        </mesh>
      ))}

      {skyscrapers.map((b, i) => (
        <group key={`sky${i}`} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color="#060610" roughness={0.25} metalness={0.75} />
          </mesh>

          {Array.from({ length: b.stripeCount }, (_, j) => (
            <mesh key={`ls${j}`} position={[b.w / 2 + 0.08, 4 + j * (b.h / (b.stripeCount + 1)), 0]}>
              <boxGeometry args={[0.15, 2.5, b.d * 0.8]} />
              <meshStandardMaterial
                color={`hsl(${b.hue}, 100%, 62%)`}
                emissive={`hsl(${b.hue}, 100%, 50%)`}
                emissiveIntensity={rng.range(1.2, 3.5)} roughness={0.1} />
            </mesh>
          ))}
          {Array.from({ length: b.stripeCount }, (_, j) => (
            <mesh key={`rs${j}`} position={[-b.w / 2 - 0.08, 4 + j * (b.h / (b.stripeCount + 1)), 0]}>
              <boxGeometry args={[0.15, 2.5, b.d * 0.8]} />
              <meshStandardMaterial
                color={`hsl(${(b.hue + 60) % 360}, 100%, 62%)`}
                emissive={`hsl(${(b.hue + 60) % 360}, 100%, 50%)`}
                emissiveIntensity={rng.range(1.0, 3.0)} roughness={0.1} />
            </mesh>
          ))}

          <mesh position={[0, b.h + 1.2, 0]} castShadow>
            <boxGeometry args={[b.w, 2.5, b.d]} />
            <meshStandardMaterial
              color={`hsl(${b.hue}, 90%, 55%)`}
              emissive={`hsl(${b.hue}, 100%, 35%)`} emissiveIntensity={1.5} roughness={0.1} />
          </mesh>

          <pointLight position={[0, b.h * 0.55, 0]} color={`hsl(${b.hue}, 100%, 65%)`} intensity={4} distance={50} decay={2} />
        </group>
      ))}

      {hoverBridges.map((br, i) => (
        <group key={`hb${i}`} position={[br.x, br.y, br.z]} rotation={[0, br.rot, 0]}>
          <mesh castShadow>
            <boxGeometry args={[br.len, 1.5, 4]} />
            <meshStandardMaterial color="#0a0a14" roughness={0.3} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[br.len, 0.2, 3.6]} />
            <meshStandardMaterial
              color={`hsl(${br.hue}, 100%, 58%)`}
              emissive={`hsl(${br.hue}, 100%, 40%)`} emissiveIntensity={1.8} roughness={0.1} />
          </mesh>
          <pointLight position={[0, 0, 0]} color={`hsl(${br.hue}, 100%, 65%)`} intensity={5} distance={40} decay={2} />
        </group>
      ))}

      {holoSigns.map((s, i) => (
        <group key={`hs${i}`} position={[s.x, s.y, s.z]} rotation={[0, s.ry, 0]}>
          <mesh>
            <boxGeometry args={[s.w, s.h, 0.15]} />
            <meshStandardMaterial
              color={`hsl(${s.hue}, 100%, 60%)`}
              emissive={`hsl(${s.hue}, 100%, 45%)`}
              emissiveIntensity={1.5} transparent opacity={0.7} roughness={0.05} />
          </mesh>
          <pointLight color={`hsl(${s.hue}, 100%, 65%)`} intensity={2} distance={20} decay={2} />
        </group>
      ))}
    </group>
  );
}
