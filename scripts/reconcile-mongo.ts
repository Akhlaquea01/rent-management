/**
 * One-off, idempotent reconciliation script (Phase 1).
 *
 * Compares the still-live static JSON (the current data source, served from
 * GitHub Pages) against the MongoDB `Rent_Management` database and backfills
 * anything missing:
 *   - tenant_details  <- tenant.json
 *   - rent_ledger     <- {year}.json for 2019..current year
 *   - expenses        <- expenses.json
 *   - advance_transactions (new collection) <- data.json's advanceTransactions
 *
 * Safe to re-run: every write is a "does this record already exist?" check
 * before inserting, never a blind overwrite of existing documents.
 *
 * Usage: npm run reconcile-mongo   (reads MONGODB_URI from .env.local)
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import dns from "dns";
import { MongoClient, Db } from "mongodb";

// See api/_lib/mongodb.ts - some local/ISP DNS resolvers handle the SRV/TXT
// lookups mongodb+srv:// needs unreliably. Point Node at public resolvers.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const STATIC_BASE = "https://akhlaquea01.github.io/records_siwaipatti";
const START_YEAR = 2019;
const END_YEAR = new Date().getFullYear();

async function fetchJson(path: string): Promise<any | null> {
  const res = await fetch(`${STATIC_BASE}/${path}`);
  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Failed to fetch ${path}: HTTP ${res.status}`);
  }
  return res.json();
}

async function reconcileTenantDetails(db: Db) {
  const tenantJson = await fetchJson("tenant.json");
  if (!Array.isArray(tenantJson)) {
    console.warn("  tenant.json unavailable or not an array - skipping tenant_details backfill");
    return 0;
  }

  const collection = db.collection("tenant_details");
  let inserted = 0;

  for (const entry of tenantJson) {
    const t = entry?.tenant;
    if (!entry?.shop_no || !t) continue;

    const exists = await collection.findOne({ shop_no: entry.shop_no });
    if (exists) continue;

    await collection.insertOne({
      shop_no: entry.shop_no,
      tenant_name: t.tenant_name ?? "",
      fathers_name: t.fathers_name ?? "",
      id_number: t.id_number ?? "",
      mobile_number: t.mobile_number ?? "",
      email: t.email ?? "",
      address: t.address ?? "",
      monthly_rent: t.monthly_rent ?? 0,
      advance_paid: t.advance_paid ?? null,
      agreement_status: t.agreement_status ?? "",
      status: t.status ?? "Inactive",
      comment: t.comment ?? null,
      advance_remaining: t.advance_remaining ?? null,
      total_due: t.total_due ?? 0,
      due_months: t.due_months ?? "",
      tenant_name_hindi: t.tenant_name_hindi ?? "",
    });
    inserted++;
  }

  return inserted;
}

async function reconcileRentLedger(db: Db) {
  const collection = db.collection("rent_ledger");
  let inserted = 0;

  for (let year = START_YEAR; year <= END_YEAR; year++) {
    const yearJson = await fetchJson(`${year}.json`);
    if (!yearJson) continue;

    // {year}.json is keyed by the year string at the top level: { "2021": { shops: {...} } }
    const yearBlock = yearJson[String(year)] ?? yearJson;
    const shopsObj = yearBlock?.shops ?? {};

    for (const [shopNo, shopData] of Object.entries<any>(shopsObj)) {
      const monthlyData = shopData?.monthlyData ?? {};

      for (const [month, m] of Object.entries<any>(monthlyData)) {
        const filter = { shop_no: shopNo, rent_year: year, rent_month: month };
        const exists = await collection.findOne(filter);
        if (exists) continue;

        await collection.insertOne({
          payment_date: m.date ? new Date(m.date) : null,
          shop_no: shopNo,
          tenant_name: shopData?.tenant?.name ?? "",
          rent_month: month,
          rent_year: year,
          monthly_rent: m.rent ?? shopData?.rentAmount ?? 0,
          amount_paid: m.paid ?? 0,
          advance_deducted: m.advanceUsed ?? 0,
          old_shop_no: null,
          Comments: m.comment ?? null,
          payment_status: m.status === "Pending" ? "Due" : m.status ?? "Due",
          partially_paid: m.status === "Partial" ? 1 : 0,
        });
        inserted++;
      }
    }
  }

  return inserted;
}

async function reconcileExpenses(db: Db) {
  const spendingData = await fetchJson("expenses.json");
  if (!spendingData || typeof spendingData !== "object") {
    console.warn("  expenses.json unavailable - skipping expenses backfill");
    return 0;
  }

  const collection = db.collection("expenses");
  let inserted = 0;

  for (const [, monthsData] of Object.entries<any>(spendingData)) {
    for (const [, monthData] of Object.entries<any>(monthsData)) {
      const details = monthData?.expense_details ?? [];
      for (const tx of details) {
        if (!tx?.date) continue;
        const txnDate = new Date(tx.date);
        const filter = {
          txn_date: txnDate,
          amount: tx.amount ?? 0,
          description: tx.description ?? "",
          category: tx.category ?? "",
        };
        const exists = await collection.findOne(filter);
        if (exists) continue;

        await collection.insertOne({
          txn_date: txnDate,
          amount: tx.amount ?? 0,
          description: tx.description ?? "",
          category: tx.category ?? "Other",
          sub_category: tx.sub_category ?? "",
          payment_method: tx.paymentMethod ?? "",
        });
        inserted++;
      }
    }
  }

  return inserted;
}

async function reconcileAdvanceTransactions(db: Db) {
  const dataJson = await fetchJson("data.json");
  const advanceTransactions = dataJson?.advanceTransactions;
  if (!advanceTransactions || typeof advanceTransactions !== "object") {
    console.warn("  data.json advanceTransactions unavailable - skipping advance_transactions backfill");
    return 0;
  }

  const collection = db.collection("advance_transactions");
  let inserted = 0;

  for (const [shopNo, transactions] of Object.entries<any>(advanceTransactions)) {
    if (!Array.isArray(transactions)) continue;

    for (const t of transactions) {
      const txnDate = t.date ? new Date(t.date) : null;
      const filter = {
        shop_no: shopNo,
        date: txnDate,
        amount: t.amount ?? 0,
        type: t.type,
        description: t.description ?? "",
      };
      const exists = await collection.findOne(filter);
      if (exists) continue;

      await collection.insertOne({
        shop_no: shopNo,
        name: t.name ?? undefined,
        type: t.type,
        amount: t.amount ?? 0,
        date: txnDate,
        description: t.description ?? "",
        phoneNumber: t.phoneNumber ?? undefined,
        email: t.email ?? undefined,
        status: t.status ?? undefined,
      });
      inserted++;
    }
  }

  return inserted;
}

async function printSummary(db: Db) {
  const [tenants, rentEntries, expenses, advanceTxns] = await Promise.all([
    db.collection("tenant_details").countDocuments(),
    db.collection("rent_ledger").countDocuments(),
    db.collection("expenses").countDocuments(),
    db.collection("advance_transactions").countDocuments(),
  ]);

  const duesAgg = await db
    .collection("tenant_details")
    .aggregate([{ $group: { _id: null, totalDues: { $sum: "$total_due" } } }])
    .toArray();
  const paidAgg = await db
    .collection("rent_ledger")
    .aggregate([{ $group: { _id: null, totalPaid: { $sum: "$amount_paid" } } }])
    .toArray();

  console.log("\n=== Verification summary ===");
  console.log(`tenant_details:         ${tenants} documents`);
  console.log(`rent_ledger:            ${rentEntries} documents`);
  console.log(`expenses:               ${expenses} documents`);
  console.log(`advance_transactions:   ${advanceTxns} documents`);
  console.log(`Sum(tenant_details.total_due): ${duesAgg[0]?.totalDues ?? 0}`);
  console.log(`Sum(rent_ledger.amount_paid):  ${paidAgg[0]?.totalPaid ?? 0}`);
  console.log("Cross-check these totals against the source JSON before treating Phase 1 as verified.");
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI. Set it in .env.local (see .env.example) before running this script.");
    process.exit(1);
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "Rent_Management");

  try {
    console.log("Reconciling tenant_details from tenant.json...");
    console.log(`  inserted: ${await reconcileTenantDetails(db)}`);

    console.log(`Reconciling rent_ledger from ${START_YEAR}.json..${END_YEAR}.json...`);
    console.log(`  inserted: ${await reconcileRentLedger(db)}`);

    console.log("Reconciling expenses from expenses.json...");
    console.log(`  inserted: ${await reconcileExpenses(db)}`);

    console.log("Reconciling advance_transactions from data.json...");
    console.log(`  inserted: ${await reconcileAdvanceTransactions(db)}`);

    await printSummary(db);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Reconciliation failed:", err);
  process.exit(1);
});
