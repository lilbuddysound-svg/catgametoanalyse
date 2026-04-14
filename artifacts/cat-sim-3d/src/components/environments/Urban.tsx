import React from "react";
import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

const WALL_T   = 0.45;
const DOOR_W   = 3.2;
const DOOR_H   = 3.8;
const WINDOW_W = 1.6;
const WINDOW_H = 1.4;

interface BuildingDef {
  x: number; z: number;
  w: number; d: number; h: number;
  color: string; roofColor: string;
  doorFacing: 0 | 1 | 2 | 3; // 0=South(+z) 1=North(-z) 2=East(+x) 3=West(-x)
}

function WalkableBuilding({ b }: { b: BuildingDef }) {
  const { x, z, w, d, h, color, roofColor, doorFacing } = b;
  const sideW = (w - DOOR_W) / 2;
  const sideD = (d - DOOR_W) / 2;
  const lintelH = h - DOOR_H;

  const wallMat = <meshStandardMaterial color={color} roughness={0.88} />;
  const roofMat = <meshStandardMaterial color={roofColor} roughness={0.72} />;
  const floorMat = <meshStandardMaterial color="#b8b0a4" roughness={0.92} />;

  function solidWall(px: number, py: number, pz: number, wx: number, wy: number, wz: number, key: string) {
    return (
      <mesh key={key} position={[x + px, py, z + pz]} castShadow receiveShadow>
        <boxGeometry args={[wx, wy, wz]} />
        {wallMat}
      </mesh>
    );
  }

  const walls: React.ReactElement[] = [];

  if (doorFacing === 0) {
    // Door on South (+z) wall
    walls.push(solidWall(0, h/2, -d/2, w, h, WALL_T, "wN"));
    walls.push(solidWall(-sideW/2 - DOOR_W/2, h/2, d/2, sideW, h, WALL_T, "wSL"));
    walls.push(solidWall( sideW/2 + DOOR_W/2, h/2, d/2, sideW, h, WALL_T, "wSR"));
    walls.push(solidWall(0, DOOR_H + lintelH/2, d/2, DOOR_W, lintelH, WALL_T, "wST"));
    walls.push(solidWall(-w/2, h/2, 0, WALL_T, h, d, "wW"));
    walls.push(solidWall( w/2, h/2, 0, WALL_T, h, d, "wE"));
  } else if (doorFacing === 1) {
    // Door on North (-z) wall
    walls.push(solidWall(0, h/2, d/2, w, h, WALL_T, "wS"));
    walls.push(solidWall(-sideW/2 - DOOR_W/2, h/2, -d/2, sideW, h, WALL_T, "wNL"));
    walls.push(solidWall( sideW/2 + DOOR_W/2, h/2, -d/2, sideW, h, WALL_T, "wNR"));
    walls.push(solidWall(0, DOOR_H + lintelH/2, -d/2, DOOR_W, lintelH, WALL_T, "wNT"));
    walls.push(solidWall(-w/2, h/2, 0, WALL_T, h, d, "wW"));
    walls.push(solidWall( w/2, h/2, 0, WALL_T, h, d, "wE"));
  } else if (doorFacing === 2) {
    // Door on East (+x) wall
    walls.push(solidWall(0, h/2, -d/2, w, h, WALL_T, "wN"));
    walls.push(solidWall(0, h/2,  d/2, w, h, WALL_T, "wS"));
    walls.push(solidWall(-w/2, h/2, 0, WALL_T, h, d, "wW"));
    walls.push(solidWall(w/2, h/2, -sideD/2 - DOOR_W/2, WALL_T, h, sideD, "wEL"));
    walls.push(solidWall(w/2, h/2,  sideD/2 + DOOR_W/2, WALL_T, h, sideD, "wER"));
    walls.push(solidWall(w/2, DOOR_H + lintelH/2, 0, WALL_T, lintelH, DOOR_W, "wET"));
  } else {
    // Door on West (-x) wall
    walls.push(solidWall(0, h/2, -d/2, w, h, WALL_T, "wN"));
    walls.push(solidWall(0, h/2,  d/2, w, h, WALL_T, "wS"));
    walls.push(solidWall(w/2, h/2, 0, WALL_T, h, d, "wE"));
    walls.push(solidWall(-w/2, h/2, -sideD/2 - DOOR_W/2, WALL_T, h, sideD, "wWL"));
    walls.push(solidWall(-w/2, h/2,  sideD/2 + DOOR_W/2, WALL_T, h, sideD, "wWR"));
    walls.push(solidWall(-w/2, DOOR_H + lintelH/2, 0, WALL_T, lintelH, DOOR_W, "wWT"));
  }

  return (
    <>
      {walls}
      {/* Roof */}
      <mesh position={[x, h + WALL_T / 2, z]} castShadow>
        <boxGeometry args={[w + WALL_T * 2, WALL_T, d + WALL_T * 2]} />
        {roofMat}
      </mesh>
      {/* Interior floor */}
      <mesh position={[x, WALL_T / 2, z]} receiveShadow>
        <boxGeometry args={[w - WALL_T, WALL_T, d - WALL_T]} />
        {floorMat}
      </mesh>
    </>
  );
}

export function Urban({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const rng = makeRng(Math.abs(tileX * 661031 + tileZ * 557019));

  const streetNS = rng.next() > 0.5;
  const streetW  = rng.range(10, 18);
  const count    = rng.int(4, 7);

  const buildingDefs: BuildingDef[] = [];
  const baseColors = [
    "#a89880", "#8898a8", "#b8a890", "#90a090", "#a09098", "#b0a878", "#9898b0",
  ];

  for (let i = 0; i < count; i++) {
    const side   = i % 2 === 0 ? -1 : 1;
    const spread = i < 2 ? 0 : Math.floor(i / 2);
    const bw     = rng.range(12, 22);
    const bd     = rng.range(8, 16);
    const bh     = rng.range(8, 24);
    const color  = rng.pick(baseColors);
    const roofColor = "#5a5850";

    const streetOffset = (streetW / 2 + bw / 2 + 3);
    const along = spread * 30 + rng.range(-5, 5);

    const bx = streetNS
      ? offsetX + side * streetOffset
      : offsetX + along - 30;
    const bz = streetNS
      ? offsetZ + along - 30
      : offsetZ + side * streetOffset;

    const doorFacing = (streetNS
      ? (side < 0 ? 2 : 3)
      : (side < 0 ? 0 : 1)) as 0 | 1 | 2 | 3;

    buildingDefs.push({ x: bx, z: bz, w: bw, d: bd, h: bh, color, roofColor, doorFacing });
  }

  const lampposts = Array.from({ length: 6 }, () => ({
    x: offsetX + rng.range(-65, 65), z: offsetZ + rng.range(-65, 65),
    h: rng.range(7, 11),
  }));

  const roadColor   = "#606060";
  const pavingColor = "#888880";

  return (
    <group>
      {/* Street */}
      <mesh position={[offsetX, 0.05, offsetZ]} receiveShadow>
        <boxGeometry args={[
          streetNS ? streetW : 152,
          0.1,
          streetNS ? 152 : streetW,
        ]} />
        <meshStandardMaterial color={roadColor} roughness={0.9} />
      </mesh>

      {/* Pavement (sidewalk strips) */}
      {[[-1, 1], [1, 1]].map(([side], i) => (
        <mesh key={`pave${i}`} position={[
          streetNS ? offsetX + side * (streetW / 2 + 3) : offsetX,
          0.08,
          streetNS ? offsetZ : offsetZ + side * (streetW / 2 + 3),
        ]} receiveShadow>
          <boxGeometry args={[
            streetNS ? 5 : 152,
            0.06,
            streetNS ? 152 : 5,
          ]} />
          <meshStandardMaterial color={pavingColor} roughness={0.88} />
        </mesh>
      ))}

      {/* Lamp posts */}
      {lampposts.map((lp, i) => (
        <group key={`lp${i}`} position={[lp.x, 0, lp.z]}>
          <mesh position={[0, lp.h / 2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.16, lp.h, 6]} />
            <meshStandardMaterial color="#4a4a58" roughness={0.6} metalness={0.5} />
          </mesh>
          <mesh position={[0, lp.h, 0]}>
            <sphereGeometry args={[0.55, 8, 6]} />
            <meshStandardMaterial color="#fffcd8" emissive="#ffe090" emissiveIntensity={1.2} roughness={0.4} />
          </mesh>
          <pointLight position={[lp.x, lp.h - 0.2, lp.z]} intensity={12} distance={22} decay={2} color="#ffe8a0" />
        </group>
      ))}

      {/* Walkable buildings */}
      {buildingDefs.map((b, i) => (
        <WalkableBuilding key={`bld${i}`} b={b} />
      ))}
    </group>
  );
}
