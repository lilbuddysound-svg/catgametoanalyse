import { makeRng } from "@/lib/rng";

interface Props { tileX: number; tileZ: number; offsetX: number; offsetZ: number; }

function generateMaze(cols: number, rows: number, seed: number) {
  const rng = makeRng(seed);
  const visited = new Array(cols * rows).fill(false);
  const walls = {
    h: new Array(cols * (rows + 1)).fill(true),
    v: new Array((cols + 1) * rows).fill(true),
  };

  const idx = (c: number, r: number) => r * cols + c;
  const hIdx = (c: number, r: number) => r * cols + c;
  const vIdx = (c: number, r: number) => r * (cols + 1) + c;

  const stack: number[] = [];
  let cur = 0;
  visited[cur] = true;
  stack.push(cur);

  while (stack.length > 0) {
    const c = cur % cols;
    const r = Math.floor(cur / cols);
    const neighbors: Array<[number, number, number]> = [];

    if (c > 0 && !visited[idx(c - 1, r)]) neighbors.push([c - 1, r, 0]);
    if (c < cols - 1 && !visited[idx(c + 1, r)]) neighbors.push([c + 1, r, 1]);
    if (r > 0 && !visited[idx(c, r - 1)]) neighbors.push([c, r - 1, 2]);
    if (r < rows - 1 && !visited[idx(c, r + 1)]) neighbors.push([c, r + 1, 3]);

    if (neighbors.length === 0) {
      cur = stack.pop()!;
      continue;
    }

    const [nc, nr, dir] = neighbors[Math.floor(rng.next() * neighbors.length)];
    if (dir === 0) walls.v[vIdx(c, r)] = false;
    else if (dir === 1) walls.v[vIdx(c + 1, r)] = false;
    else if (dir === 2) walls.h[hIdx(c, r)] = false;
    else walls.h[hIdx(c, r + 1)] = false;

    cur = idx(nc, nr);
    visited[cur] = true;
    stack.push(cur);
  }
  return walls;
}

export function Maze({ tileX, tileZ, offsetX, offsetZ }: Props) {
  const COLS = 7, ROWS = 7;
  const CELL = 18;
  const WALL_W = 2.5;
  const WALL_H = 16;
  const seed = Math.abs(tileX * 314159 + tileZ * 271828) % 0x7fffffff || 777;

  const maze = generateMaze(COLS, ROWS, seed);
  const totalW = COLS * CELL;
  const totalD = ROWS * CELL;
  const ox = offsetX - totalW / 2;
  const oz = offsetZ - totalD / 2;

  const wallMeshes: JSX.Element[] = [];
  let key = 0;

  for (let r = 0; r <= ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (maze.h[r * COLS + c]) {
        wallMeshes.push(
          <mesh key={key++} position={[ox + c * CELL + CELL / 2, WALL_H / 2, oz + r * CELL]} castShadow>
            <boxGeometry args={[CELL + WALL_W, WALL_H, WALL_W]} />
            <meshStandardMaterial color="#7a6a5a" roughness={0.9} />
          </mesh>
        );
      }
    }
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS; c++) {
      if (maze.v[r * (COLS + 1) + c]) {
        wallMeshes.push(
          <mesh key={key++} position={[ox + c * CELL, WALL_H / 2, oz + r * CELL + CELL / 2]} castShadow>
            <boxGeometry args={[WALL_W, WALL_H, CELL + WALL_W]} />
            <meshStandardMaterial color="#7a6a5a" roughness={0.9} />
          </mesh>
        );
      }
    }
  }

  return (
    <group>
      {wallMeshes}
      <mesh position={[offsetX, 0.15, offsetZ]} receiveShadow>
        <boxGeometry args={[totalW + WALL_W * 2, 0.3, totalD + WALL_W * 2]} />
        <meshStandardMaterial color="#6a5a48" roughness={1} />
      </mesh>
      <mesh position={[ox + 0.5 * CELL, WALL_H / 2 + 4, oz + 0.5 * CELL]}>
        <sphereGeometry args={[1.5, 8, 8]} />
        <meshStandardMaterial color="#ffdd44" emissive="#ffaa00" emissiveIntensity={2} />
      </mesh>
      <pointLight position={[ox + 0.5 * CELL, WALL_H, oz + 0.5 * CELL]} color="#ffdd44" intensity={5} distance={25} decay={2} />
    </group>
  );
}
