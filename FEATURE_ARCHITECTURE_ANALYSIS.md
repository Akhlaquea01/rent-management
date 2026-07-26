# Rent Management System - Feature Architecture & Data Flow Analysis

## 1. Executive Summary

This document provides a comprehensive technical analysis of the **Rent Management System** (Siwaipatti). It covers the end-to-end data pipeline, feature specifications, frontend state architecture, and a deep-dive analysis of a critical data-fetching anomaly where inactive or historical shops (such as **Shop 065**) fail to appear on initial page load.

---

## 2. End-to-End System Architecture

The application operates as a **serverless, decoupled static architecture** with a manual ETL pipeline.

```mermaid
flowchart TD
    A[Excel Spreadsheets\nManual Rent & Tenant Edits] -->|Import| B[(PostgreSQL Database)]
    B -->|Execute Stored Procedures| C[Export Data to JSON Files]
    C -->|Git Push| D[GitHub Repo: records_siwaipatti]
    D -->|GitHub Pages Static CDN| E[https://akhlaquea01.github.io/records_siwaipatti/]
    E -->|HTTPS GET request| F[React SPA on Vercel]
```

### Data Pipeline Stages
1. **Source Data Management**:
   - Rent collections, tenant onboarding, advance payments, and monthly dues are recorded manually in Excel spreadsheets.
2. **Database Import & Stored Procedures**:
   - Excel records are imported into a PostgreSQL database.
   - Stored SQL procedures aggregate tenant statuses, compute running dues, calculate monthly balances, and output structured JSON payloads:
     - `{year}.json` (e.g. `2019.json`, `2020.json`, ..., `2026.json`): Contains tenant details, shop numbers, previous year dues, and monthly rent breakdown for that year.
     - `data.json`: Contains global `advanceTransactions` categorized by shop number.
     - `expenditure.json`: Contains operational expenses and category summaries.
3. **Static File Hosting (CDN)**:
   - JSON payloads are pushed to the GitHub repository `akhlaquea01/records_siwaipatti` and served via **GitHub Pages**.
4. **Client Application Consumption**:
   - The React single-page application (hosted on Vercel) fetches these static JSON endpoints on demand to render UI components.

---

## 3. Core Features & Component Architecture

| Feature Component | File Path | Core Functionality | Data Dependencies |
| :--- | :--- | :--- | :--- |
| **Rent Context & Store** | [RentContext.tsx](file:///e:/rent-management/src/context/RentContext.tsx) | Global React Context & Reducer managing state for loaded years, active transactions, and async fetches. | Fetches `data.json` and `{year}.json` dynamically. |
| **Tenant History** | [TenantHistory.tsx](file:///e:/rent-management/src/pages/TenantHistory.tsx) | Multi-year and single-year rent ledger per shop, including monthly rent, paid amounts, advance used, dues status, and PDF generator. | Reads `data.years`, `data.advanceTransactions`. |
| **Dashboard** | [Dashboard.tsx](file:///e:/rent-management/src/pages/Dashboard.tsx) | High-level collection statistics, active vs inactive shop counts, total pending dues, advance balance, and monthly collection charts. | Reads selected year data from `RentContext`. |
| **Reports** | [Reports.tsx](file:///e:/rent-management/src/pages/Reports.tsx) | Monthly collection reports, dues tracker, excel/pdf export, and comparison with previous months. | Dynamically requests needed years for dues calculation. |
| **Tenant Management** | [TenantManagement.tsx](file:///e:/rent-management/src/pages/TenantManagement.tsx) | Directory view of active/inactive tenants, contact details, agreements, and quick filters. | Reads `data.years`. |
| **Advance Tracker** | [AdvanceTracker.tsx](file:///e:/rent-management/src/pages/AdvanceTracker.tsx) | Historical ledger of advance deposits and deductions across shops. | Reads `data.advanceTransactions`. |
| **Expenditure Dashboard** | [ExpenditureDashboard.tsx](file:///e:/rent-management/src/pages/ExpenditureDashboard.tsx) | Income vs Expense charts, monthly/yearly summaries, and spending analytics. | Fetches expenditure dataset. |

---

## 4. Root Cause Analysis: The Inactive/Historical Shop Loading Bug (e.g., Shop 065)

### Problem Statement
When a user opens pages like **Tenant History** on initial load:
- The app defaults to loading the current year (e.g. `2026.json`).
- **Shop 065** (which was inactive in 2022 or replaced/split into 65-A) **does not appear in the "Choose Shop" dropdown**.
- The dropdown initially only displays **Shop 65-A** and other shops present in `2026.json`.
- **Shop 065 only appears in the dropdown after the user manually selects a previous year (e.g., 2021 or 2022)** from the year dropdown.

---

### Technical Root Cause Breakdown

#### 1. Lazy Year Fetching Strategy on Startup
In [RentContext.tsx](file:///e:/rent-management/src/context/RentContext.tsx#L456-L462):
```typescript
useEffect(() => {
  const currentYear = new Date().getFullYear().toString(); // "2026"
  fetchAdvanceTransactions(); // Fetches data.json
  fetchYearData(currentYear); // Fetches ONLY 2026.json
}, []);
```
On application load, `state.data.years` contains **ONLY** keys for `2026`.

#### 2. Shop Dropdown Populated from Currently Loaded `data.years` State
In [TenantHistory.tsx](file:///e:/rent-management/src/pages/TenantHistory.tsx#L334-L345):
```typescript
const allShops: Array<{ shopNumber: string; tenant: any; year: string }> = [];
Object.entries(data.years).forEach(([year, yearData]: [string, any]) => {
  Object.entries(yearData.shops).forEach(([shopNumber, shop]: [string, any]) => {
    allShops.push({ shopNumber, tenant: shop.tenant, year });
  });
});

const activeShops = allShops
  .filter((shop) => shop.tenant.status === "Active" || shop.tenant.status === "Inactive")
  .filter((shop, index, self) => index === self.findIndex((s) => s.shopNumber === shop.shopNumber));
```
- Since `data.years` only holds `2026` initially, `allShops` is constructed **strictly from `2026.json`**.
- Because **Shop 065** was marked Inactive in 2022 and does not exist in `2026.json`, it is omitted from `activeShops`.
- Only when the user selects `2021` or `2022` does `fetchYearData("2021")` run, populating `data.years["2021"]` and triggering a re-render where Shop 065 becomes visible in the dropdown.

#### 3. Fallback Logic Flaw in Missing Year Fetching
In [RentContext.tsx](file:///e:/rent-management/src/context/RentContext.tsx#L294-L304):
When a year data file returns 404 or missing shops, fallback logic creates a synthetic year object but explicitly filters:
```typescript
if (shopData.tenant && shopData.tenant.status === 'Active') {
  newYearShops[shopNo] = { ...shopData, monthlyData: {} };
}
```
This hardcoded active-only condition discards inactive shop history during fallbacks.

#### 4. Lack of Master Shop Index (`manifest.json`)
The static repository hosts `{year}.json` files individually, but does not provide a master list of all historical shops and active years (`master_shops.json` or `manifest.json`). The frontend is forced to deduce available shops from whatever year files happen to be loaded into memory.

---

## 5. Architectural Recommendations & Solution Blueprint

### Recommendation 1: Database Procedure Enhancement (Master Shop Manifest)
Modify the PostgreSQL export procedure to output a lightweight global `manifest.json` or `shops_index.json` alongside annual JSONs.

```json
{
  "lastUpdated": "2026-07-26T14:00:00Z",
  "availableYears": ["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"],
  "masterShops": [
    {
      "shopNumber": "065",
      "displayName": "Md Naemuddin - Shop 065",
      "status": "Inactive",
      "activeYears": ["2019", "2020", "2021", "2022"],
      "replacedBy": "065-A"
    },
    {
      "shopNumber": "065-A",
      "displayName": "Md Naemuddin - Shop 065-A",
      "status": "Active",
      "activeYears": ["2023", "2024", "2025", "2026"]
    }
  ]
}
```

### Recommendation 2: Eager Startup Metadata Loading in `RentContext`
Modify `RentContext.tsx` to automatically prefetch either the global manifest or all historical year metadata on app initialization (`loadAllYearsData()`), or when entering multi-year views like **Tenant History** or **All Years**.

```typescript
// Proposed RentContext initialization
useEffect(() => {
  const initializeStore = async () => {
    await fetchAdvanceTransactions();
    await loadMasterShopManifest(); // Load global shop registry
    await fetchYearData(new Date().getFullYear().toString());
  };
  initializeStore();
}, []);
```

### Recommendation 3: Shop Renaming & Lineage Linkage
In cases where physical shops are split or re-numbered (e.g. `65` -> `65-A`), add an explicit `alias` or `parentShopNumber` attribute in PostgreSQL stored procedures so that historical ledgers and advance transactions transition seamlessly in UI reports.

---

## 6. Document Metadata
- **Author**: Antigravity AI Pair Programmer
- **Repository**: `Akhlaquea01/rent-management`
- **Target Audience**: Core Maintainers, Database Administrators, Frontend Developers
