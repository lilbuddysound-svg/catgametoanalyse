import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, sessionsTable } from "@workspace/db";
import {
  StartSessionBody,
  GetSessionParams,
  GetSessionResponse,
  EndSessionParams,
  EndSessionBody,
  EndSessionResponse,
  RecoverCatParams,
  RecoverCatResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatSession(s: typeof sessionsTable.$inferSelect) {
  return {
    id: s.id,
    catId: s.catId,
    homeLat: s.homeLat,
    homeLng: s.homeLng,
    homeGridLat: s.homeGridLat,
    homeGridLng: s.homeGridLng,
    startedAt: s.startedAt.toISOString(),
    endedAt: s.endedAt?.toISOString() ?? null,
    leftHomeAt: s.leftHomeAt?.toISOString() ?? null,
    isLost: s.isLost,
    recoveredAt: s.recoveredAt?.toISOString() ?? null,
  };
}

router.post("/sessions", async (req, res): Promise<void> => {
  const parsed = StartSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db.insert(sessionsTable).values({
    catId: parsed.data.catId,
    homeLat: parsed.data.homeLat,
    homeLng: parsed.data.homeLng,
    homeGridLat: parsed.data.homeGridLat,
    homeGridLng: parsed.data.homeGridLng,
  }).returning();

  res.status(201).json(GetSessionResponse.parse(formatSession(session)));
});

router.get("/sessions/:id", async (req, res): Promise<void> => {
  const params = GetSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, params.data.id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(GetSessionResponse.parse(formatSession(session)));
});

router.post("/sessions/:id/end", async (req, res): Promise<void> => {
  const params = EndSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = EndSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const now = new Date();
  const updateData: Record<string, unknown> = {
    endedAt: now,
  };

  if (!parsed.data.isAtHome) {
    updateData.leftHomeAt = now;
    updateData.isLost = false;
  }

  const [session] = await db.update(sessionsTable)
    .set(updateData)
    .where(eq(sessionsTable.id, params.data.id))
    .returning();

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(EndSessionResponse.parse(formatSession(session)));
});

router.post("/sessions/:id/recover", async (req, res): Promise<void> => {
  const params = RecoverCatParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db.update(sessionsTable)
    .set({
      isLost: false,
      recoveredAt: new Date(),
    })
    .where(eq(sessionsTable.id, params.data.id))
    .returning();

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(RecoverCatResponse.parse(formatSession(session)));
});

export default router;
