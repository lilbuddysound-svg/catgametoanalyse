import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { input } from "@/lib/input";

interface Props {
  catRef: React.RefObject<THREE.Group>;
  isTransformed?: boolean;
}

const CAT_SPEED = 8;
const CAT_RUN_SPEED = 18;
const CAT_TURN_SPEED = 2.2;
const GRAVITY = -22;
const JUMP_FORCE = 10;
const TILE_SIZE = 50;

export { TILE_SIZE };

export function Cat3D({ catRef, isTransformed }: Props) {
  const velY = useRef(0);
  const isGrounded = useRef(true);
  const walkTime = useRef(0);
  const rotation = useRef(0);

  const legFLRef = useRef<THREE.Mesh>(null);
  const legFRRef = useRef<THREE.Mesh>(null);
  const legBLRef = useRef<THREE.Mesh>(null);
  const legBRRef = useRef<THREE.Mesh>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const cat = catRef.current;
    if (!cat) return;

    const isRunning = input.run;
    const speed = isRunning ? CAT_RUN_SPEED : CAT_SPEED;
    const isMoving = input.forward || input.backward;

    if (input.left) rotation.current += CAT_TURN_SPEED * delta;
    if (input.right) rotation.current -= CAT_TURN_SPEED * delta;

    if (isMoving) {
      const dir = input.forward ? 1 : -0.4;
      cat.position.x += Math.sin(rotation.current) * speed * dir * delta;
      cat.position.z += Math.cos(rotation.current) * speed * dir * delta;

      const halfT = TILE_SIZE * 30;
      cat.position.x = Math.max(-halfT, Math.min(halfT, cat.position.x));
      cat.position.z = Math.max(-halfT, Math.min(halfT, cat.position.z));
    }

    if (input.jump && isGrounded.current && !input.jumpConsumed) {
      velY.current = JUMP_FORCE;
      isGrounded.current = false;
      input.jumpConsumed = true;
    }

    if (!isGrounded.current) {
      velY.current += GRAVITY * delta;
      cat.position.y += velY.current * delta;
      if (cat.position.y <= 0) {
        cat.position.y = 0;
        velY.current = 0;
        isGrounded.current = true;
        input.jumpConsumed = false;
      }
    }

    cat.rotation.y = rotation.current;

    if (isMoving || !isGrounded.current) {
      walkTime.current += delta * (isRunning ? 10 : 6) * (input.forward ? 1 : -1);
    }

    const swing = Math.sin(walkTime.current) * (isMoving ? 0.5 : 0) * (isRunning ? 1.4 : 1);
    if (legFLRef.current) legFLRef.current.rotation.x = swing;
    if (legBRRef.current) legBRRef.current.rotation.x = swing;
    if (legFRRef.current) legFRRef.current.rotation.x = -swing;
    if (legBLRef.current) legBLRef.current.rotation.x = -swing;
    if (tailRef.current) {
      tailRef.current.rotation.z = 0.4 + Math.sin(walkTime.current * 0.5) * 0.3;
    }
    if (bodyRef.current) {
      bodyRef.current.rotation.z = isMoving ? Math.sin(walkTime.current * 0.5) * 0.04 : 0;
      bodyRef.current.position.y = isRunning ? Math.abs(Math.sin(walkTime.current)) * 0.3 : 0;
    }
  });

  const furColor = isTransformed ? "#ff8c00" : "#d4956e";
  const eyeColor = isTransformed ? "#ff0000" : "#2c4a1e";
  const bellyColor = isTransformed ? "#ffa040" : "#e8c4a0";

  return (
    <group ref={catRef} position={[0, 0, 0]}>
      <group ref={bodyRef}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[0.9, 0.7, 1.6]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.92, 0.05]} castShadow>
          <boxGeometry args={[0.55, 0.55, 1.4]} />
          <meshStandardMaterial color={bellyColor} roughness={0.7} />
        </mesh>

        <mesh position={[0, 1.45, 0.55]} castShadow>
          <boxGeometry args={[0.7, 0.65, 0.65]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>
        {[[-0.2, 0.1], [0.2, 0.1]].map(([ex, ey], i) => (
          <mesh key={`ear${i}`} position={[ex, 1.45 + ey + 0.35, 0.52]} castShadow>
            <coneGeometry args={[0.12, 0.25, 4]} />
            <meshStandardMaterial color={furColor} roughness={0.8} />
          </mesh>
        ))}
        {[[-0.15, 0], [0.15, 0]].map(([ex, ez], i) => (
          <mesh key={`eye${i}`} position={[ex, 1.5, 0.88 + ez * 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color={eyeColor} roughness={0.1} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 1.38, 0.89]}>
          <sphereGeometry args={[0.05, 6, 6]} />
          <meshStandardMaterial color="#d4614a" roughness={0.5} />
        </mesh>

        <mesh ref={legFLRef} position={[-0.35, 0.38, 0.5]} castShadow>
          <boxGeometry args={[0.22, 0.75, 0.22]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>
        <mesh ref={legFRRef} position={[0.35, 0.38, 0.5]} castShadow>
          <boxGeometry args={[0.22, 0.75, 0.22]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>
        <mesh ref={legBLRef} position={[-0.35, 0.38, -0.5]} castShadow>
          <boxGeometry args={[0.22, 0.75, 0.22]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>
        <mesh ref={legBRRef} position={[0.35, 0.38, -0.5]} castShadow>
          <boxGeometry args={[0.22, 0.75, 0.22]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>

        <mesh ref={tailRef} position={[0, 0.95, -0.9]} rotation={[0, 0, 0.4]} castShadow>
          <cylinderGeometry args={[0.05, 0.12, 1.1, 7]} />
          <meshStandardMaterial color={furColor} roughness={0.8} />
        </mesh>

        {isTransformed && (
          <pointLight color="#ff6600" intensity={3} distance={8} decay={2} position={[0, 1.5, 0]} />
        )}
      </group>
    </group>
  );
}
