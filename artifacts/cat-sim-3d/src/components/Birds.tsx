import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const BIRD_COUNT = 5;
const BASE_Y = 18;

interface BirdData {
  orbitRadius: number; speed: number; phase: number;
  yOffset: number; wingPhase: number; color: string;
}

const BIRDS: BirdData[] = Array.from({ length: BIRD_COUNT }, (_, i) => ({
  orbitRadius: 28 + (i % 3) * 18,
  speed: 0.27 + (i % 4) * 0.09,
  phase: (i / BIRD_COUNT) * Math.PI * 2,
  yOffset: (i % 3) * 4,
  wingPhase: i * 0.8,
  color: i % 3 === 0 ? "#222222" : i % 3 === 1 ? "#8a6a44" : "#aa9988",
}));

interface Props { catRef: React.RefObject<THREE.Group> }

export function Birds({ catRef }: Props) {
  const groupsRef = useRef<(THREE.Group | null)[]>(Array(BIRD_COUNT).fill(null));
  const wingsLRef = useRef<(THREE.Mesh | null)[]>(Array(BIRD_COUNT).fill(null));
  const wingsRRef = useRef<(THREE.Mesh | null)[]>(Array(BIRD_COUNT).fill(null));

  useFrame(({ clock }) => {
    const t  = clock.getElapsedTime();
    const cx = catRef.current?.position.x ?? 0;
    const cz = catRef.current?.position.z ?? 0;
    for (let i = 0; i < BIRD_COUNT; i++) {
      const d = BIRDS[i];
      const g = groupsRef.current[i];
      if (!g) continue;
      const angle = t * d.speed + d.phase;
      g.position.set(
        cx + Math.cos(angle) * d.orbitRadius,
        BASE_Y + d.yOffset + Math.sin(t * 0.5 + d.phase) * 2,
        cz + Math.sin(angle) * d.orbitRadius,
      );
      g.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin((t + d.wingPhase) * 6) * 0.45;
      const wL = wingsLRef.current[i];
      const wR = wingsRRef.current[i];
      if (wL) wL.rotation.z =  flap;
      if (wR) wR.rotation.z = -flap;
    }
  });

  return (
    <>
      {BIRDS.map((d, i) => (
        <group key={i} ref={(g) => { groupsRef.current[i] = g; }}>
          <mesh>
            <sphereGeometry args={[0.22, 5, 4]} />
            <meshStandardMaterial color={d.color} roughness={0.8} />
          </mesh>
          <mesh ref={(m) => { wingsLRef.current[i] = m; }} position={[-0.27, 0, 0]}>
            <boxGeometry args={[0.48, 0.04, 0.22]} />
            <meshStandardMaterial color={d.color} roughness={0.8} />
          </mesh>
          <mesh ref={(m) => { wingsRRef.current[i] = m; }} position={[0.27, 0, 0]}>
            <boxGeometry args={[0.48, 0.04, 0.22]} />
            <meshStandardMaterial color={d.color} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}
