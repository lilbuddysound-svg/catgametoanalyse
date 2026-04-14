import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const BIRD_COUNT = 8;
const BASE_Y = 18;

interface BirdData {
  orbitRadius: number; speed: number; phase: number; yOffset: number; wingPhase: number; color: string;
}

const BIRDS: BirdData[] = Array.from({ length: BIRD_COUNT }, (_, i) => ({
  orbitRadius: 30 + (i % 3) * 20,
  speed: 0.3 + (i % 4) * 0.1,
  phase: (i / BIRD_COUNT) * Math.PI * 2,
  yOffset: (i % 3) * 4,
  wingPhase: i * 0.8,
  color: i % 3 === 0 ? "#222222" : i % 3 === 1 ? "#8a6a44" : "#aa9988",
}));

function Bird({ data, catX, catZ }: { data: BirdData; catX: React.MutableRefObject<number>; catZ: React.MutableRefObject<number> }) {
  const groupRef   = useRef<THREE.Group>(null!);
  const wingLRef   = useRef<THREE.Mesh>(null!);
  const wingRRef   = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const angle = t * data.speed + data.phase;
    const cx = catX.current + Math.cos(angle) * data.orbitRadius;
    const cz = catZ.current + Math.sin(angle) * data.orbitRadius;
    const cy = BASE_Y + data.yOffset + Math.sin(t * 0.5 + data.phase) * 2;
    if (groupRef.current) {
      groupRef.current.position.set(cx, cy, cz);
      groupRef.current.rotation.y = -angle + Math.PI / 2;
    }
    const wingFlap = Math.sin((t + data.wingPhase) * 6) * 0.45;
    if (wingLRef.current) wingLRef.current.rotation.z =  wingFlap;
    if (wingRRef.current) wingRRef.current.rotation.z = -wingFlap;
  });

  const col = data.color;
  return (
    <group ref={groupRef}>
      <mesh castShadow>
        <sphereGeometry args={[0.22, 6, 5]} />
        <meshStandardMaterial color={col} roughness={0.8} />
      </mesh>
      <mesh ref={wingLRef} position={[-0.28, 0, 0]}>
        <boxGeometry args={[0.5, 0.04, 0.25]} />
        <meshStandardMaterial color={col} roughness={0.8} />
      </mesh>
      <mesh ref={wingRRef} position={[0.28, 0, 0]}>
        <boxGeometry args={[0.5, 0.04, 0.25]} />
        <meshStandardMaterial color={col} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.25]}>
        <coneGeometry args={[0.08, 0.25, 5]} rotation={[Math.PI / 2, 0, 0] as unknown as THREE.Euler} />
        <meshStandardMaterial color={col} roughness={0.8} />
      </mesh>
    </group>
  );
}

interface Props {
  catRef: React.RefObject<THREE.Group>;
}

export function Birds({ catRef }: Props) {
  const catX = useRef(0);
  const catZ = useRef(0);

  useFrame(() => {
    if (catRef.current) {
      catX.current = catRef.current.position.x;
      catZ.current = catRef.current.position.z;
    }
  });

  return (
    <>
      {BIRDS.map((b, i) => <Bird key={i} data={b} catX={catX} catZ={catZ} />)}
    </>
  );
}
