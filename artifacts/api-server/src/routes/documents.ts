import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sessionsTable, documentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import multer from "multer";

const router: IRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

router.post("/documents", upload.single("file"), async (req, res) => {
  const sessionId = req.body.sessionId;

  if (!sessionId) {
    res.status(400).json({ error: "sessionId is required" });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "file is required" });
    return;
  }

  const sessions = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId))
    .limit(1);

  if (sessions.length === 0 || !sessions[0].isSupporter) {
    res.status(403).json({ error: "Fitur ini hanya tersedia untuk Supporter. Silakan berdonasi untuk mengakses Private Vault." });
    return;
  }

  const [doc] = await db
    .insert(documentsTable)
    .values({
      sessionId,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      content: req.file.buffer.toString("base64").slice(0, 1000),
    })
    .returning();

  res.json({
    id: doc.id,
    fileName: doc.fileName,
    fileSize: doc.fileSize,
    mimeType: doc.mimeType,
    createdAt: doc.createdAt.toISOString(),
  });
});

router.get("/documents", async (req, res) => {
  const sessionId = req.query.sessionId as string;

  if (!sessionId) {
    res.status(400).json({ error: "sessionId is required" });
    return;
  }

  const rows = await db
    .select()
    .from(documentsTable)
    .where(eq(documentsTable.sessionId, sessionId))
    .orderBy(documentsTable.createdAt);

  res.json({
    documents: rows.map((d) => ({
      id: d.id,
      fileName: d.fileName,
      fileSize: d.fileSize,
      mimeType: d.mimeType,
      createdAt: d.createdAt.toISOString(),
    })),
  });
});

router.delete("/documents/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(documentsTable).where(eq(documentsTable.id, id));

  res.json({ success: true });
});

export default router;
