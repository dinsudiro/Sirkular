import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { sessionsTable, paymentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";

const router: IRouter = Router();

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY!;
const MIDTRANS_CLIENT_KEY = process.env.MIDTRANS_CLIENT_KEY!;

const isSandbox = MIDTRANS_SERVER_KEY?.startsWith("SB-");
const SNAP_BASE_URL = isSandbox
  ? "https://app.sandbox.midtrans.com/snap/v1"
  : "https://app.midtrans.com/snap/v1";

router.post("/payment/create", async (req, res) => {
  const { sessionId, amount, name, email } = req.body;

  if (!sessionId || !amount) {
    res.status(400).json({ error: "sessionId and amount are required" });
    return;
  }

  const orderId = `SIRKULAR-${uuidv4().slice(0, 8).toUpperCase()}`;

  const snapPayload = {
    transaction_details: {
      order_id: orderId,
      gross_amount: amount,
    },
    customer_details: {
      first_name: name || "Donatur Sirkular",
      email: email || undefined,
    },
    item_details: [
      {
        id: "SUPPORTER_ACCESS",
        price: amount,
        quantity: 1,
        name: "Supporter Access - Sirkular Knowledge Engine",
      },
    ],
    callbacks: {
      finish: `${process.env.REPLIT_DOMAINS?.split(",")[0] || ""}/dashboard`,
    },
  };

  const authString = Buffer.from(`${MIDTRANS_SERVER_KEY}:`).toString("base64");

  const response = await fetch(`${SNAP_BASE_URL}/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${authString}`,
    },
    body: JSON.stringify(snapPayload),
  });

  if (!response.ok) {
    const errText = await response.text();
    req.log.error({ errText }, "Midtrans error");
    res.status(500).json({ error: "Payment gateway error" });
    return;
  }

  const snapData = (await response.json()) as { token: string; redirect_url: string };

  await db.insert(paymentsTable).values({
    orderId,
    sessionId,
    amount,
    status: "pending",
    name: name || null,
    email: email || null,
  });

  res.json({
    snapToken: snapData.token,
    orderId,
    clientKey: MIDTRANS_CLIENT_KEY,
  });
});

router.post("/payment/webhook", async (req, res) => {
  const payload = req.body as {
    order_id: string;
    transaction_status: string;
    fraud_status?: string;
    payment_type?: string;
    gross_amount?: string;
    signature_key?: string;
    status_code?: string;
  };

  const { order_id, transaction_status, fraud_status, signature_key, status_code, gross_amount } = payload;

  if (signature_key && order_id && status_code && gross_amount) {
    const rawString = `${order_id}${status_code}${gross_amount}${MIDTRANS_SERVER_KEY}`;
    const expectedSig = crypto.createHash("sha512").update(rawString).digest("hex");

    if (expectedSig !== signature_key) {
      req.log.warn({ order_id }, "Invalid webhook signature");
      res.status(403).json({ status: "forbidden" });
      return;
    }
  }

  const isSuccess =
    transaction_status === "capture" && fraud_status === "accept" ||
    transaction_status === "settlement";

  const payments = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.orderId, order_id))
    .limit(1);

  if (payments.length > 0) {
    const payment = payments[0];
    await db
      .update(paymentsTable)
      .set({
        status: transaction_status,
        paymentType: payload.payment_type || null,
        updatedAt: new Date(),
      })
      .where(eq(paymentsTable.orderId, order_id));

    if (isSuccess) {
      await db
        .update(sessionsTable)
        .set({
          isSupporter: true,
          searchLimit: 99999,
          updatedAt: new Date(),
        })
        .where(eq(sessionsTable.sessionId, payment.sessionId));

      req.log.info({ sessionId: payment.sessionId, orderId: order_id }, "Supporter activated");
    }
  }

  res.json({ status: "ok" });
});

router.get("/payment/status/:sessionId", async (req, res) => {
  const { sessionId } = req.params;

  const sessions = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sessionId, sessionId))
    .limit(1);

  if (sessions.length === 0) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const s = sessions[0];
  res.json({
    isSupporter: s.isSupporter,
    searchCount: s.searchCount,
    searchLimit: s.searchLimit,
  });
});

export default router;
