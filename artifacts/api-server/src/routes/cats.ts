import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, catsTable, tilesTable, sessionsTable } from "@workspace/db";
import {
  CreateCatBody,
  GetCatParams,
  GetCatResponse,
  UpdateCatParams,
  UpdateCatBody,
  UpdateCatResponse,
  AddXpParams,
  AddXpBody,
  AddXpResponse,
  GetCatStatsParams,
  GetCatStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function xpToNextLevel(level: number): number {
  return level * 100;
}

function computeCatResponse(cat: typeof catsTable.$inferSelect) {
  return {
    id: cat.id,
    name: cat.name,
    photoUrl: cat.photoUrl,
    level: cat.level,
    xp: cat.xp,
    xpToNext: xpToNextLevel(cat.level),
    speed: cat.speed,
    jumpHeight: cat.jumpHeight,
    isTransformed: cat.isTransformed,
    personalityType: cat.personalityType,
    createdAt: cat.createdAt.toISOString(),
  };
}

router.post("/cats", async (req, res): Promise<void> => {
  const parsed = CreateCatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cat] = await db.insert(catsTable).values({
    name: parsed.data.name,
    photoUrl: parsed.data.photoUrl,
  }).returning();

  res.status(201).json(computeCatResponse(cat));
});

router.get("/cats/:id", async (req, res): Promise<void> => {
  const params = GetCatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cat] = await db.select().from(catsTable).where(eq(catsTable.id, params.data.id));
  if (!cat) {
    res.status(404).json({ error: "Cat not found" });
    return;
  }

  res.json(computeCatResponse(cat));
});

router.patch("/cats/:id", async (req, res): Promise<void> => {
  const params = UpdateCatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCatBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name) updateData.name = parsed.data.name;
  if (parsed.data.photoUrl) updateData.photoUrl = parsed.data.photoUrl;
  if (parsed.data.personalityType) updateData.personalityType = parsed.data.personalityType;

  const [cat] = await db.update(catsTable).set(updateData).where(eq(catsTable.id, params.data.id)).returning();
  if (!cat) {
    res.status(404).json({ error: "Cat not found" });
    return;
  }

  res.json(UpdateCatResponse.parse(computeCatResponse(cat)));
});

router.post("/cats/:id/add-xp", async (req, res): Promise<void> => {
  const params = AddXpParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddXpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [cat] = await db.select().from(catsTable).where(eq(catsTable.id, params.data.id));
  if (!cat) {
    res.status(404).json({ error: "Cat not found" });
    return;
  }

  let newXp = cat.xp + parsed.data.amount;
  let newLevel = cat.level;
  let newSpeed = cat.speed;
  let newJump = cat.jumpHeight;
  let transformed = cat.isTransformed;

  while (newLevel < 10 && newXp >= xpToNextLevel(newLevel)) {
    newXp -= xpToNextLevel(newLevel);
    newLevel++;
    newSpeed = 1.0 + (newLevel - 1) * 0.3;
    newJump = 1.0 + (newLevel - 1) * 0.2;
  }

  if (newLevel >= 10 && !transformed) {
    transformed = true;
    newSpeed *= 1.5;
    newJump *= 1.5;
  }

  const [updated] = await db.update(catsTable).set({
    xp: newXp,
    level: newLevel,
    speed: newSpeed,
    jumpHeight: newJump,
    isTransformed: transformed,
  }).where(eq(catsTable.id, params.data.id)).returning();

  res.json(AddXpResponse.parse(computeCatResponse(updated)));
});

router.get("/stats/:catId", async (req, res): Promise<void> => {
  const params = GetCatStatsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [cat] = await db.select().from(catsTable).where(eq(catsTable.id, params.data.catId));
  if (!cat) {
    res.status(404).json({ error: "Cat not found" });
    return;
  }

  const [tileCount] = await db.select({ count: sql<number>`count(*)::int` }).from(tilesTable).where(eq(tilesTable.generatedBy, params.data.catId));
  const [sessionCount] = await db.select({ count: sql<number>`count(*)::int` }).from(sessionsTable).where(eq(sessionsTable.catId, params.data.catId));
  const [lostCount] = await db.select({ count: sql<number>`count(*)::int` }).from(sessionsTable).where(sql`${sessionsTable.catId} = ${params.data.catId} AND ${sessionsTable.isLost} = true`);

  res.json(GetCatStatsResponse.parse({
    totalTilesExplored: tileCount?.count ?? 0,
    totalSessions: sessionCount?.count ?? 0,
    totalXpEarned: cat.xp + (cat.level - 1) * 100,
    timesLost: lostCount?.count ?? 0,
    currentLevel: cat.level,
    isTransformed: cat.isTransformed,
  }));
});

export default router;
