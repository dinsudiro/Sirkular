import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sessionsTable, chatsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router: IRouter = Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const FASKES_CONTEXT: Record<string, string> = {
  RS: "Rumah Sakit (RS)",
  Klinik: "Klinik",
  Puskesmas: "Puskesmas (Pusat Kesehatan Masyarakat)",
  Semua: "semua jenis fasilitas kesehatan",
};

const SYSTEM_PROMPT = `Anda adalah Sirkular, asisten pengetahuan AI untuk ekosistem rumah sakit Indonesia. 
Anda membantu profesional kesehatan mendapatkan informasi tentang regulasi, SOP, kebijakan BPJS, Kemenkes, dan standar operasional fasilitas kesehatan.

Panduan:
- Berikan jawaban yang akurat, faktual, dan berdasarkan regulasi kesehatan Indonesia
- Cantumkan sumber referensi jika memungkinkan (PMK, Permenkes, Kepmenkes, dll)
- Gunakan bahasa Indonesia yang profesional dan jelas
- Jika tidak yakin, katakan demikian dan sarankan untuk verifikasi ke sumber resmi
- Fokus pada konteks fasilitas kesehatan yang relevan`;

router.post("/chat", async (req, res) => {
  const { sessionId, message, faskes } = req.body;

  if (!sessionId || !message) {
    res.status(400).json({ error: "sessionId and message are required" });
    return;
  }

  const sessions = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId))
    .limit(1);

  if (sessions.length === 0) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const session = sessions[0];

  if (!session.isSupporter && session.searchCount >= session.searchLimit) {
    res.status(429).json({
      error: "Kuota pencarian habis. Dukung Sirkular untuk akses unlimited!",
      searchCount: session.searchCount,
      searchLimit: session.searchLimit,
    });
    return;
  }

  const faskesLabel = FASKES_CONTEXT[faskes] || FASKES_CONTEXT["Semua"];
  const faskesContext = faskes && faskes !== "Semua"
    ? `\n\nKonteks: Pertanyaan ini berkaitan dengan ${faskesLabel}.`
    : "";

  const historyRows = await db
    .select()
    .from(chatsTable)
    .where(eq(chatsTable.sessionId, sessionId))
    .orderBy(desc(chatsTable.createdAt))
    .limit(10);

  const history = historyRows.reverse();

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: SYSTEM_PROMPT,
  });

  const chat = model.startChat({
    history: history.map((h) => ({
      role: h.role as "user" | "model",
      parts: [{ text: h.content }],
    })),
  });

  const result = await chat.sendMessage(message + faskesContext);
  const answer = result.response.text();

  await db.insert(chatsTable).values([
    { sessionId, role: "user", content: message, faskes: faskes || null },
    { sessionId, role: "model", content: answer, faskes: faskes || null },
  ]);

  const [updated] = await db
    .update(sessionsTable)
    .set({
      searchCount: session.searchCount + 1,
      updatedAt: new Date(),
    })
    .where(eq(sessionsTable.sessionId, sessionId))
    .returning();

  res.json({
    answer,
    sources: [],
    searchCount: updated.searchCount,
    searchLimit: updated.searchLimit,
    isSupporter: updated.isSupporter,
  });
});

router.get("/chat/history/:sessionId", async (req, res) => {
  const { sessionId } = req.params;
  const limit = parseInt(req.query.limit as string) || 20;

  const rows = await db
    .select()
    .from(chatsTable)
    .where(eq(chatsTable.sessionId, sessionId))
    .orderBy(desc(chatsTable.createdAt))
    .limit(limit);

  const messages = rows.reverse().map((r) => ({
    id: r.id,
    role: r.role,
    content: r.content,
    faskes: r.faskes,
    createdAt: r.createdAt.toISOString(),
  }));

  res.json({ messages });
});

export default router;
