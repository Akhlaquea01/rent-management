import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb } from "../_lib/mongodb";
import { toNum, toNumOrNull } from "../_lib/num";

// Matches src/types/index.ts's ApiTenantData - the shape TenantManagement.tsx
// already expects from today's tenant.json.
interface ApiTenantDataResponse {
  shop_no: string;
  tenant: {
    email: string;
    status: string;
    address: string;
    comment: string | null;
    id_number: string;
    total_due: number | null;
    due_months: string | null;
    tenant_name: string;
    tenant_name_hindi: string;
    advance_paid: number | null;
    fathers_name: string;
    monthly_rent: number;
    mobile_number: string;
    agreement_status: string;
    advance_remaining: number | null;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const db = await getDb();

    const { status, shop_no, search } = req.query;
    const filter: Record<string, any> = {};

    if (status && typeof status === "string") {
      filter.status = status;
    }
    if (shop_no && typeof shop_no === "string") {
      filter.shop_no = shop_no;
    }
    if (search && typeof search === "string") {
      filter.$or = [
        { tenant_name: { $regex: search, $options: "i" } },
        { shop_no: { $regex: search, $options: "i" } },
        { mobile_number: { $regex: search, $options: "i" } },
      ];
    }

    const docs = await db
      .collection("tenant_details")
      .find(
        filter,
        {
          projection: {
            shop_no: 1,
            email: 1,
            status: 1,
            address: 1,
            comment: 1,
            id_number: 1,
            total_due: 1,
            due_months: 1,
            tenant_name: 1,
            tenant_name_hindi: 1,
            advance_paid: 1,
            fathers_name: 1,
            monthly_rent: 1,
            mobile_number: 1,
            agreement_status: 1,
            advance_remaining: 1,
          },
        }
      )
      .toArray();

    const tenants: ApiTenantDataResponse[] = docs.map((doc: any) => ({
      shop_no: doc.shop_no,
      tenant: {
        email: doc.email ?? "",
        status: doc.status,
        address: doc.address ?? "",
        comment: doc.comment ?? null,
        id_number: doc.id_number ?? "",
        total_due: toNumOrNull(doc.total_due),
        due_months: doc.due_months ?? null,
        tenant_name: doc.tenant_name,
        tenant_name_hindi: doc.tenant_name_hindi ?? "",
        advance_paid: toNumOrNull(doc.advance_paid),
        fathers_name: doc.fathers_name ?? "",
        monthly_rent: toNum(doc.monthly_rent),
        mobile_number: doc.mobile_number ?? "",
        agreement_status: doc.agreement_status ?? "",
        advance_remaining: toNumOrNull(doc.advance_remaining),
      },
    }));

    res.status(200).json(tenants);
  } catch (err: any) {
    console.error("Error fetching tenants:", err);
    res.status(500).json({ error: "Failed to fetch tenants", details: err?.message || String(err) });
  }
}
