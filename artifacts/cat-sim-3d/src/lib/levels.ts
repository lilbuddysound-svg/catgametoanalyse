export const LEVEL_THRESHOLDS = [0, 100, 500, 1000, 2000, 3000, 5000, 7000, 9000, 10000];

export function getLevel(tiles: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (tiles >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}
