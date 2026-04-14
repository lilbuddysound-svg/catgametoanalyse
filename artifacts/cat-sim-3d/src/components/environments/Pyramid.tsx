import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

export function Pyramid({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 666613 + tileZ * 400009));
  const cx = offsetX, cz = offsetZ;

  const sandDunes = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-65, 65), z: cz + rng.range(-65, 65),
    r: rng.range(10, 22), h: rng.range(4, 12),
  }));

  const sphinxes = [
    { x: cx - 42, z: cz + 20 },
    { x: cx - 42, z: cz - 20 },
    { x: cx + 42, z: cz + 20 },
    { x: cx + 42, z: cz - 20 },
  ];

  const obelisks = [
    { x: cx - 20, z: cz + 50, h: rng.range(25, 40) },
    { x: cx + 20, z: cz + 50, h: rng.range(25, 40) },
    { x: cx - 20, z: cz - 50, h: rng.range(20, 32) },
    { x: cx + 20, z: cz - 50, h: rng.range(20, 32) },
  ];

  const smallPyramids = [
    { x: cx - 52, z: cz - 45, size: 24, height: 32 },
    { x: cx + 48, z: cz + 50, size: 18, height: 24 },
    { x: cx - 48, z: cz + 55, size: 14, height: 18 },
  ];

  const hieroglyphPanels = Array.from({ length: 8 }, () => ({
    x: cx + rng.range(-55, 55), z: cz + rng.range(-55, 55),
    ry: rng.range(0, Math.PI * 2), h: rng.range(8, 16),
  }));

  const sandstoneBlocks = Array.from({ length: 14 }, () => ({
    x: cx + rng.range(-62, 62), z: cz + rng.range(-62, 62),
    sx: rng.range(4, 10), sy: rng.range(2, 6), sz: rng.range(4, 10),
    ry: rng.range(0, Math.PI),
  }));

  return (
    <group>
      {sandDunes.map((d, i) => (
        <mesh key={`dune${i}`} position={[d.x, d.h * 0.35, d.z]} receiveShadow>
          <sphereGeometry args={[d.r, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c09a3a" roughness={0.98} />
        </mesh>
      ))}

      <mesh position={[cx, 34, cz]} castShadow>
        <coneGeometry args={[50, 68, 4]} rotation={[0, Math.PI / 4, 0]} />
        <meshStandardMaterial color="#c8a84b" roughness={0.88} />
      </mesh>
      <mesh position={[cx, 0.2, cz]} receiveShadow>
        <cylinderGeometry args={[52, 55, 1, 4]} />
        <meshStandardMaterial color="#b89030" roughness={0.95} />
      </mesh>
      <pointLight position={[cx, 65, cz]} color="#ffdd88" intensity={6} distance={120} decay={2} />

      {smallPyramids.map((p, i) => (
        <group key={`sp${i}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, p.height / 2, 0]} castShadow>
            <coneGeometry args={[p.size, p.height, 4]} rotation={[0, Math.PI / 4, 0]} />
            <meshStandardMaterial color="#c0a040" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[p.size + 1, p.size + 2, 0.8, 4]} />
            <meshStandardMaterial color="#b09030" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {sphinxes.map((s, i) => (
        <group key={`sphinx${i}`} position={[s.x, 0, s.z]}>
          <mesh position={[0, 6, 0]} castShadow>
            <boxGeometry args={[18, 10, 35]} />
            <meshStandardMaterial color="#c8a840" roughness={0.85} />
          </mesh>
          <mesh position={[0, 14, 14]} castShadow>
            <sphereGeometry args={[7, 10, 10]} />
            <meshStandardMaterial color="#c4a038" roughness={0.8} />
          </mesh>
          <mesh position={[0, 8, 20]} castShadow>
            <boxGeometry args={[12, 10, 6]} />
            <meshStandardMaterial color="#b89030" roughness={0.85} />
          </mesh>
          <mesh position={[0, 18, 15]}>
            <boxGeometry args={[5, 4, 2]} />
            <meshStandardMaterial color="#e8c050" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {obelisks.map((o, i) => (
        <group key={`ob${i}`} position={[o.x, 0, o.z]}>
          <mesh position={[0, o.h / 2, 0]} castShadow>
            <boxGeometry args={[3.5, o.h, 3.5]} />
            <meshStandardMaterial color="#c09838" roughness={0.85} />
          </mesh>
          <mesh position={[0, o.h + 2.5, 0]} castShadow>
            <coneGeometry args={[2.5, 5, 4]} rotation={[0, Math.PI / 4, 0]} />
            <meshStandardMaterial color="#ffd050" roughness={0.7} metalness={0.2} />
          </mesh>
          <pointLight position={[0, o.h, 0]} color="#ffcc44" intensity={2} distance={30} decay={2} />
        </group>
      ))}

      {hieroglyphPanels.map((p, i) => (
        <mesh key={`hp${i}`} position={[p.x, p.h / 2, p.z]} rotation={[0, p.ry, 0]} castShadow>
          <boxGeometry args={[0.8, p.h, 6]} />
          <meshStandardMaterial color="#b89030" roughness={0.9} />
        </mesh>
      ))}

      {sandstoneBlocks.map((b, i) => (
        <mesh key={`sb${i}`} position={[b.x, b.sy / 2, b.z]} rotation={[0, b.ry, 0]} castShadow>
          <boxGeometry args={[b.sx, b.sy, b.sz]} />
          <meshStandardMaterial color="#c0a040" roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}
