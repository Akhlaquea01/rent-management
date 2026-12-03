import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/mongodb";
import { toNum } from "../_lib/num";

// rent_ledger.payment_status / partially_paid -> the app's MonthlyData.status enum.
function normalizeStatus(
  paymentStatus: string | undefined,
  partiallyPaid: unknown
): "Paid" | "Pending" | "Partial" {
  if (partiallyPaid) {
    return "Partial";
  }
  const s = (paymentStatus || "").toLowerCase();
  if (s === "paid") return "Paid";
  if (s === "partial" || s === "partially paid") return "Partial";
  return "Pending";
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// tenant_details.due_months is stored as "Aug-26, Oct-26"; the rest of the app
// uses "August 2026" (same as past-year dues), so normalise to that.
function normalizeDueMonth(token: string): string {
  const m = token.trim().match(/^([A-Za-z]+)[-\s](\d{2}|\d{4})$/);
  if (!m) return token.trim();
  const idx = MONTHS.findIndex((x) => x.toLowerCase().startsWith(m[1].slice(0, 3).toLowerCase()));
  if (idx < 0) return token.trim();
  const yr = m[2].length === 2 ? `20${m[2]}` : m[2];
  return `${MONTHS[idx]} ${yr}`;
}

// Joins tenant_details + rent_ledger for one year into the existing
// { shops: { [shopNumber]: ShopData } } shape RentContext.fetchYearData expects,
// so the reducer and every page reading state.data.years[year] need no changes.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const yearParam = req.query.year;
  const year = Number(Array.isArray(yearParam) ? yearParam[0] : yearParam);
  if (!year || Number.isNaN(year)) {
    res.status(400).json({ error: "Invalid year" });
    return;
  }

  try {
    const db = await getDb();

    const shopNoParam = req.query.shop_no;
    const ledgerFilter: Record<string, any> = { rent_year: year };

    if (shopNoParam && typeof shopNoParam === "string") {
      ledgerFilter.shop_no = shopNoParam;
    }

    // Field projection to fetch only required fields and reduce payload / BSON decoding overhead
    const ledgerDocs = await db
      .collection("rent_ledger")
      .find(
        ledgerFilter,
        {
          projection: {
            shop_no: 1,
            rent_month: 1,
            monthly_rent: 1,
            amount_paid: 1,
            payment_status: 1,
            partially_paid: 1,
            payment_date: 1,
            Comments: 1,
            advance_deducted: 1,
            tenant_name: 1,
          },
        }
      )
      .toArray();

    // Group ledger documents by shop_no in a Map for O(1) lookups
    const ledgerByShop = new Map<string, any[]>();
    const shopNoSet = new Set<string>();

    for (const doc of ledgerDocs) {
      if (!doc.shop_no) continue;
      shopNoSet.add(doc.shop_no);
      let list = ledgerByShop.get(doc.shop_no);
      if (!list) {
        list = [];
        ledgerByShop.set(doc.shop_no, list);
      }
      list.push(doc);
    }

    const currentYear = new Date().getFullYear();
    const isPastYear = year < currentYear;
    const isCurrentYear = year === currentYear;

    const tenantProjection = {
      shop_no: 1,
      tenant_name: 1,
      tenant_name_hindi: 1,
      mobile_number: 1,
      email: 1,
      address: 1,
      status: 1,
      agreement_status: 1,
      total_due: 1,
      due_months: 1,
      monthly_rent: 1,
      advance_paid: 1,
      advance_remaining: 1,
    };

    // Current year (all-shops view): also include tenants with no ledger rows this year
    // who still owe dues or hold an advance (e.g. former tenants), otherwise those
    // balances silently drop out of the dashboard totals.
    let tenantDocs: any[];
    if (isCurrentYear && !shopNoParam) {
      tenantDocs = await db.collection("tenant_details").find({}, { projection: tenantProjection }).toArray();
      for (const t of tenantDocs) {
        if (t.shop_no && !shopNoSet.has(t.shop_no) && (toNum(t.total_due) > 0 || toNum(t.advance_remaining) > 0)) {
          shopNoSet.add(t.shop_no);
        }
      }
    }
    const shopNumbers = Array.from(shopNoSet);

    if (!(isCurrentYear && !shopNoParam)) {
      tenantDocs = shopNumbers.length
        ? await db
            .collection("tenant_details")
            .find({ shop_no: { $in: shopNumbers } }, { projection: tenantProjection })
            .toArray()
        : [];
    }
    const tenantByShop = new Map<string, any>(
      tenantDocs.map((d: any) => [d.shop_no, d])
    );

    const snapshotDocs = shopNumbers.length
      ? await db
          .collection("annual_shop_snapshots")
          .find({ rent_year: year, shop_no: { $in: shopNumbers } })
          .toArray()
      : [];
    const snapshotByShop = new Map<string, any>(
      snapshotDocs.map((d: any) => [d.shop_no, d])
    );

    // For past years, query rent_ledger up to requested year to compute point-in-time dues
    const historicalDuesByShop = new Map<string, { totalDues: number; dueMonths: string[] }>();

    if (isPastYear && shopNumbers.length > 0) {
      const unpaidLedgerDocs = await db
        .collection("rent_ledger")
        .find({
          rent_year: { $lte: year },
          shop_no: { $in: shopNumbers },
          $or: [
            { payment_status: { $in: ["Due", "Pending", "Unpaid", "due", "pending"] } },
            { partially_paid: 1 },
          ],
        })
        .toArray();

      for (const doc of unpaidLedgerDocs) {
        const unpaid =
          toNum(doc.monthly_rent) - toNum(doc.amount_paid) - toNum(doc.advance_deducted);
        if (unpaid > 0) {
          let entry = historicalDuesByShop.get(doc.shop_no);
          if (!entry) {
            entry = { totalDues: 0, dueMonths: [] };
            historicalDuesByShop.set(doc.shop_no, entry);
          }
          entry.totalDues += unpaid;
          entry.dueMonths.push(`${doc.rent_month} ${doc.rent_year}`);
        }
      }
    }

    const shops: Record<string, any> = {};

    for (const shopNo of shopNumbers) {
      const tenantDoc = tenantByShop.get(shopNo);
      const snapshotDoc = snapshotByShop.get(shopNo);
      const shopLedgerDocs = ledgerByShop.get(shopNo) || [];

      const monthlyData: Record<string, any> = {};
      shopLedgerDocs.forEach((doc: any) => {
        monthlyData[doc.rent_month] = {
          rent: toNum(doc.monthly_rent),
          paid: toNum(doc.amount_paid),
          status: normalizeStatus(doc.payment_status, doc.partially_paid),
          date: doc.payment_date ? new Date(doc.payment_date).toISOString() : "",
          comment: doc.Comments ?? "",
          advanceUsed: toNum(doc.advance_deducted),
        };
      });

      // Fallback tenant name from snapshot / ledger's own denormalized field
      const fallbackName = snapshotDoc?.tenant_name ?? shopLedgerDocs[0]?.tenant_name ?? "Unknown";

      const histDues = historicalDuesByShop.get(shopNo);
      let totalDuesVal: number;
      let dueMonthsVal: string[];

      if (isCurrentYear && tenantDoc) {
        // Current year: tenant_details is the live record. annual_shop_snapshots is a
        // frozen copy and shows stale (often 0) dues. On top of it, any month the ledger
        // still marks unpaid (and which has fallen due) that tenant_details missed is added.
        totalDuesVal = toNum(tenantDoc.total_due);
        dueMonthsVal = tenantDoc.due_months
          ? String(tenantDoc.due_months).split(",").map(normalizeDueMonth).filter(Boolean)
          : [];
        const nowMonthIdx = new Date().getMonth();
        for (const doc of shopLedgerDocs) {
          const monthIdx = MONTHS.indexOf(doc.rent_month);
          if (monthIdx < 0 || monthIdx > nowMonthIdx) continue;
          if (normalizeStatus(doc.payment_status, doc.partially_paid) === "Paid") continue;
          const unpaid =
            toNum(doc.monthly_rent) - toNum(doc.amount_paid) - toNum(doc.advance_deducted);
          const label = `${doc.rent_month} ${year}`;
          if (unpaid > 0 && !dueMonthsVal.includes(label)) {
            dueMonthsVal.push(label);
            totalDuesVal += unpaid;
          }
        }
      } else {
        totalDuesVal = toNum(
          snapshotDoc?.total_dues ?? (isPastYear ? histDues?.totalDues ?? 0 : tenantDoc?.total_due ?? 0)
        );
        const raw = snapshotDoc?.due_months ?? (
          isPastYear
            ? histDues?.dueMonths ?? []
            : tenantDoc?.due_months
            ? String(tenantDoc.due_months).split(",").map(normalizeDueMonth).filter(Boolean)
            : []
        );
        dueMonthsVal = Array.isArray(raw) ? raw : String(raw).split(",").map((x) => x.trim()).filter(Boolean);
      }

      shops[shopNo] = {
        tenant: {
          name: tenantDoc?.tenant_name ?? fallbackName,
          tenant_name_hindi: tenantDoc?.tenant_name_hindi ?? "",
          phoneNumber: tenantDoc?.mobile_number ?? "",
          email: tenantDoc?.email ?? "",
          address: tenantDoc?.address ?? "",
          status: tenantDoc?.status ?? "Inactive",
          agreementDate: tenantDoc?.agreement_status ?? "",
          total_due: totalDuesVal,
          due_months: dueMonthsVal.join(", "),
        },
        rentAmount: toNum(snapshotDoc?.rent_amount ?? tenantDoc?.monthly_rent ?? shopLedgerDocs[0]?.monthly_rent),
        advanceAmount: toNum(
          isCurrentYear && tenantDoc
            ? tenantDoc.advance_remaining ?? tenantDoc.advance_paid ?? snapshotDoc?.advance_amount
            : snapshotDoc?.advance_amount ?? tenantDoc?.advance_remaining ?? tenantDoc?.advance_paid
        ),
        previousYearDues: {
          totalDues: totalDuesVal,
          dueMonths: dueMonthsVal,
          description: isPastYear ? "Unpaid rents up to this year" : "",
        },
        monthlyData,
      };
    }

    res.status(200).json({ shops });
  } catch (err: any) {
    console.error(`Error fetching year data for ${year}:`, err);
    res.status(500).json({ error: "Failed to fetch year data", details: err?.message || String(err) });
  }
}
