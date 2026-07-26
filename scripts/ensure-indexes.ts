/**
 * Database indexing script to ensure fast query responses for Rent Management.
 * Run with: npm run ensure-indexes
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { getDb } from "../api/_lib/mongodb";

async function ensureIndexes() {
  console.log("🚀 Initializing database index creation...");
  const db = await getDb();

  try {
    // 1. rent_ledger indexes
    console.log("Creating indexes for collection: rent_ledger...");
    await db.collection("rent_ledger").createIndex(
      { rent_year: 1, shop_no: 1 },
      { name: "idx_rent_year_shop_no" }
    );
    await db.collection("rent_ledger").createIndex(
      { shop_no: 1 },
      { name: "idx_shop_no" }
    );

    // 2. tenant_details indexes
    console.log("Creating indexes for collection: tenant_details...");
    await db.collection("tenant_details").createIndex(
      { shop_no: 1 },
      { unique: true, name: "idx_tenant_shop_no_unique" }
    );
    await db.collection("tenant_details").createIndex(
      { status: 1 },
      { name: "idx_tenant_status" }
    );

    // 3. expenses indexes
    console.log("Creating indexes for collection: expenses...");
    await db.collection("expenses").createIndex(
      { txn_date: -1 },
      { name: "idx_expenses_txn_date" }
    );
    await db.collection("expenses").createIndex(
      { category: 1 },
      { name: "idx_expenses_category" }
    );

    // 4. advance_transactions indexes
    console.log("Creating indexes for collection: advance_transactions...");
    await db.collection("advance_transactions").createIndex(
      { shop_no: 1, date: 1 },
      { name: "idx_advance_shop_date" }
    );

    console.log("✅ Database indexes created successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating database indexes:", error);
    process.exit(1);
  }
}

ensureIndexes();
