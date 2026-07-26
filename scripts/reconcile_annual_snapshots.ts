import { MongoClient } from 'mongodb';
import { config } from 'dotenv';
config({ path: '.env.local' });
import dns from 'dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

const STATIC_BASE = "https://akhlaquea01.github.io/records_siwaipatti";
const START_YEAR = 2019;
const END_YEAR = 2026;

async function reconcileSnapshots() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI");
    return;
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "Rent_Management");
  const collection = db.collection("annual_shop_snapshots");

  // Create unique index on { shop_no: 1, rent_year: 1 }
  await collection.createIndex({ shop_no: 1, rent_year: 1 }, { unique: true });

  let inserted = 0;
  let updated = 0;

  for (let year = START_YEAR; year <= END_YEAR; year++) {
    const res = await fetch(`${STATIC_BASE}/${year}.json`);
    if (!res.ok) continue;

    const yearJson = await res.json();
    const yearBlock = yearJson[String(year)] ?? yearJson;
    const shopsObj = yearBlock?.shops ?? {};

    for (const [shopNo, shopData] of Object.entries<any>(shopsObj)) {
      const advanceAmount = shopData?.advanceAmount ?? 0;
      const rentAmount = shopData?.rentAmount ?? 0;
      const tenantName = shopData?.tenant?.name ?? "";
      const totalDues = shopData?.previousYearDues?.totalDues ?? 0;
      const dueMonths = shopData?.previousYearDues?.dueMonths ?? [];

      const resUpdate = await collection.updateOne(
        { shop_no: shopNo, rent_year: year },
        {
          $set: {
            shop_no: shopNo,
            rent_year: year,
            advance_amount: advanceAmount,
            rent_amount: rentAmount,
            tenant_name: tenantName,
            total_dues: totalDues,
            due_months: dueMonths,
            updated_at: new Date(),
          },
        },
        { upsert: true }
      );

      if (resUpdate.upsertedCount > 0) inserted++;
      else if (resUpdate.modifiedCount > 0) updated++;
    }
  }

  console.log(`Annual Shop Snapshots Reconciled: Upserted=${inserted}, Updated=${updated}`);

  // Print summary per year
  for (let year = START_YEAR; year <= END_YEAR; year++) {
    const docs = await collection.find({ rent_year: year }).toArray();
    let sumAdv = 0;
    docs.forEach(d => sumAdv += (d.advance_amount || 0));
    console.log(`Year ${year}: Total Snapshot Advance Balance = ₹${sumAdv.toLocaleString('en-IN')}`);
  }

  await client.close();
}

reconcileSnapshots().catch(console.error);
