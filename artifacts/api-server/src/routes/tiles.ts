import { Router, type IRouter } from "express";
import { and, gte, lte, eq } from "drizzle-orm";
import { db, tilesTable } from "@workspace/db";
import {
  GetTilesQueryParams,
  GetTilesResponse,
  GenerateTileBody,
  GenerateTileResponse,
} from "@workspace/api-zod";

const BIOMES = [
  "anime_village",
  "enchanted_forest",
  "golden_city",
  "sci_fi_hub",
  "shopping_district",
  "mountain_peak",
  "horror_corner",
  "pokemon_meadow",
  "utopia_garden",
  "naruto_arena",
  "crystal_cave",
  "neon_street",
  "cozy_town",
  "beach_paradise",
  "cloud_kingdom",
  "mushroom_grove",
];

function seedFromCoords(gridLat: number, gridLng: number): number {
  let hash = 5381;
  const str = `${gridLat}:${gridLng}`;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) & 0x7fffffff;
  }
  return hash;
}

function biomeFromSeed(seed: number): string {
  return BIOMES[seed % BIOMES.length];
}

function featuresFromSeed(seed: number): string {
  const features: string[] = [];
  const rng = (seed * 16807 + 12345) & 0x7fffffff;

  if (rng % 5 === 0) features.push("collectible");
  if (rng % 7 === 0) features.push("npc");
  if (rng % 11 === 0) features.push("treasure");
  if (rng % 3 === 0) features.push("decoration");
  if (rng % 13 === 0) features.push("quest_marker");

  return JSON.stringify(features);
}

const router: IRouter = Router();

router.get("/tiles", async (req, res): Promise<void> => {
  const params = GetTilesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const tiles = await db.select().from(tilesTable).where(
    and(
      gte(tilesTable.gridLat, Math.floor(params.data.minLat)),
      lte(tilesTable.gridLat, Math.ceil(params.data.maxLat)),
      gte(tilesTable.gridLng, Math.floor(params.data.minLng)),
      lte(tilesTable.gridLng, Math.ceil(params.data.maxLng)),
    )
  );

  const response = tiles.map(t => ({
    id: t.id,
    gridLat: t.gridLat,
    gridLng: t.gridLng,
    biome: t.biome,
    seed: t.seed,
    features: t.features,
    generatedBy: t.generatedBy,
    generatedAt: t.generatedAt.toISOString(),
  }));

  res.json(GetTilesResponse.parse(response));
});

router.post("/tiles", async (req, res): Promise<void> => {
  const parsed = GenerateTileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(tilesTable).where(
    and(
      eq(tilesTable.gridLat, parsed.data.gridLat),
      eq(tilesTable.gridLng, parsed.data.gridLng),
    )
  );

  if (existing.length > 0) {
    const t = existing[0];
    res.json(GenerateTileResponse.parse({
      id: t.id,
      gridLat: t.gridLat,
      gridLng: t.gridLng,
      biome: t.biome,
      seed: t.seed,
      features: t.features,
      generatedBy: t.generatedBy,
      generatedAt: t.generatedAt.toISOString(),
    }));
    return;
  }

  const seed = seedFromCoords(parsed.data.gridLat, parsed.data.gridLng);
  const biome = biomeFromSeed(seed);
  const features = featuresFromSeed(seed);

  const [tile] = await db.insert(tilesTable).values({
    gridLat: parsed.data.gridLat,
    gridLng: parsed.data.gridLng,
    biome,
    seed,
    features,
    generatedBy: parsed.data.catId ?? null,
  }).returning();

  res.status(201).json(GenerateTileResponse.parse({
    id: tile.id,
    gridLat: tile.gridLat,
    gridLng: tile.gridLng,
    biome: tile.biome,
    seed: tile.seed,
    features: tile.features,
    generatedBy: tile.generatedBy,
    generatedAt: tile.generatedAt.toISOString(),
  }));
});

export default router;
