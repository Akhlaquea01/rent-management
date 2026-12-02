import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/mongodb";
import { toNum } from "../_lib/num";

// Reads the advance_transactions collection (per-event deposit/deduction log,
// backfilled by scripts/reconcile-mongo.ts from data.json) and groups it by
// shopNumber to match today's data.json advanceTransactions shape, so
// RentContext.fetchAdvanceTransactions needs no shape changes downstream.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const db = await getDb();

    const { shop_no, type } = req.query;
    const filter: Record<string, any> = {};

    if (shop_no && typeof shop_no === "string") {
      filter.shop_no = shop_no;
    }
    if (type && typeof type === "string") {
      filter.type = type;
    }

    const docs = await db
      .collection("advance_transactions")
      .find(
        filter,
        {
          projection: {
            shop_no: 1,
            name: 1,
            type: 1,
            amount: 1,
            date: 1,
            description: 1,
            phoneNumber: 1,
            email: 1,
            status: 1,
          },
        }
      )
      .sort({ date: 1 })
      .toArray();

    const grouped: Record<string, any[]> = {};
    docs.forEach((doc: any) => {
      const shopNo = doc.shop_no;
      if (!grouped[shopNo]) {
        grouped[shopNo] = [];
      }
      grouped[shopNo].push({
        name: doc.name ?? undefined,
        type: doc.type,
        amount: toNum(doc.amount),
        date: doc.date ? new Date(doc.date).toISOString() : "",
        description: doc.description ?? "",
        phoneNumber: doc.phoneNumber ?? undefined,
        email: doc.email ?? undefined,
        status: doc.status ?? undefined,
      });
    });

    res.status(200).json({ advanceTransactions: grouped });
  } catch (err: any) {
    console.error("Error fetching advance transactions:", err);
    res.status(500).json({ error: "Failed to fetch advance transactions", details: err?.message || String(err) });
  }
}
