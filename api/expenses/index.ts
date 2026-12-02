import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/mongodb";
import { toNum } from "../_lib/num";

// The live consumer of expenses.json today is ExpenditureDashboard.tsx, which
// expects a SpendingData shape - { [year]: { [month]: { incomeDetails, expense_details } } } -
// not the flat Expense[] the (unused) src/data/expenditureData.ts assumes. This
// endpoint reshapes the flat `expenses` collection into that nested shape so
// ExpenditureDashboard.tsx needs no changes beyond its fetch URL.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const db = await getDb();

    const { year, category, search } = req.query;

    const filter: Record<string, any> = {};

    if (year && typeof year === "string") {
      // txn_date is stored as a BSON Date, not a string, so a $regex
      // filter here always matches zero documents - use a date range.
      const yearNum = parseInt(year, 10);
      if (!isNaN(yearNum)) {
        filter.txn_date = {
          $gte: new Date(Date.UTC(yearNum, 0, 1)),
          $lt: new Date(Date.UTC(yearNum + 1, 0, 1)),
        };
      }
    }

    if (category && typeof category === "string") {
      filter.category = category;
    }

    if (search && typeof search === "string") {
      filter.$or = [
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { sub_category: { $regex: search, $options: "i" } },
      ];
    }

    const docs = await db
      .collection("expenses")
      .find(
        filter,
        {
          projection: {
            txn_date: 1,
            amount: 1,
            category: 1,
            description: 1,
            sub_category: 1,
            payment_method: 1,
          },
        }
      )
      .toArray();

    const spendingData: Record<string, Record<string, any>> = {};

    docs.forEach((doc: any) => {
      if (!doc.txn_date) return;
      const txnDate = new Date(doc.txn_date);
      const year = String(txnDate.getFullYear());
      const month = txnDate.toLocaleDateString("en-US", { month: "long" });

      if (!spendingData[year]) {
        spendingData[year] = {};
      }
      if (!spendingData[year][month]) {
        // No income-tracking collection exists yet - defaults to 0 until one is added.
        spendingData[year][month] = { incomeDetails: { totalIncome: 0 }, expense_details: [] };
      }

      spendingData[year][month].expense_details.push({
        date: txnDate.toISOString(),
        amount: toNum(doc.amount),
        category: doc.category ?? "Other",
        description: doc.description ?? "",
        sub_category: doc.sub_category ?? "",
        paymentMethod: doc.payment_method ?? "",
      });
    });

    res.status(200).json(spendingData);
  } catch (err: any) {
    console.error("Error fetching expenses:", err);
    res.status(500).json({ error: "Failed to fetch expenses", details: err?.message || String(err) });
  }
}
