import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

const router: IRouter = Router();

router.post("/session", async (req, res) => {
  const { sessionId } = req.body || {};

  if (sessionId) {
    const existing = await db
      .select()
      .from(sessionsTable)
      .where(eq(sessionsTable.sessionId, sessionId))
      .limit(1);

    if (existing.length > 0) {
      const s = existing[0];
      res.json({
        sessionId: s.sessionId,
        isSupporter: s.isSupporter,
        searchCount: s.searchCount,
        searchLimit: s.searchLimit,
        createdAt: s.createdAt.toISOString(),
      });
      return;
    }
  }

  const newId = sessionId || uuidv4();
  const [created] = await db
    .insert(sessionsTable)
    .values({ sessionId: newId })
    .returning();

  res.json({
    sessionId: created.sessionId,
    isSupporter: created.isSupporter,
    searchCount: created.searchCount,
    searchLimit: created.searchLimit,
    createdAt: created.createdAt.toISOString(),
  });
});

router.get("/session/:sessionId", async (req, res) => {
  const { sessionId } = req.params;
  const rows = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const s = rows[0];
  res.json({
    sessionId: s.sessionId,
    isSupporter: s.isSupporter,
    searchCount: s.searchCount,
    searchLimit: s.searchLimit,
    createdAt: s.createdAt.toISOString(),
  });
});

export default router;
