# Issue Report: Inactive & Historical Shops (e.g. Shop 065) Missing from Initial Dropdowns & Reports

## Issue Summary
**Title**: `[BUG] Inactive and historical shops (e.g., Shop 065) missing from initial UI dropdowns due to lazy year-data fetching`  
**Labels**: `bug`, `architecture`, `data-fetching`, `ux`, `high-priority`  
**Affected Pages**: `Tenant History` ([TenantHistory.tsx](file:///e:/rent-management/src/pages/TenantHistory.tsx)), `Tenant Management` ([TenantManagement.tsx](file:///e:/rent-management/src/pages/TenantManagement.tsx)), `Dashboard` ([Dashboard.tsx](file:///e:/rent-management/src/pages/Dashboard.tsx)), `Reports` ([Reports.tsx](file:///e:/rent-management/src/pages/Reports.tsx)).

---

## Environment & Data Architecture Context
- **Deployment**: Single Page React Application hosted on Vercel (`rent-management-pi.vercel.app`).
- **Data Backend**: Serverless static JSON CDN hosted on GitHub Pages (`akhlaquea01.github.io/records_siwaipatti/{year}.json`).
- **ETL Flow**: Excel spreadsheets -> PostgreSQL Database -> Stored Procedure Export -> Static GitHub JSON files.

---

## Bug Description & Scenario

### Expected Behavior
When navigating to the **Tenant History** page, the "Choose Shop" dropdown should list **all historical and current shops** (both Active and Inactive shops across all operating years), enabling the landlord to inspect history for any shop (e.g. Shop 065, Shop 065-A, etc.).

### Actual Behavior
1. Upon initial page load (when the current year `2026.json` is loaded), **Shop 065 is completely missing from the Shop dropdown**.
2. Only shops present in `2026.json` (such as `Shop 065-A`) are visible.
3. **Shop 065 only appears in the dropdown after the user selects a previous year (e.g., 2021 or 2022)** from the year dropdown, which triggers a fetch for `2021.json` and updates the React Context state.

---

## Visual Proof & Network Logs

```
[Initial Page Load - Year 2026]
Network tab fetches:
- GET https://akhlaquea01.github.io/records_siwaipatti/data.json (200 OK)
- GET https://akhlaquea01.github.io/records_siwaipatti/2026.json (200 OK)

Dropdown options populated:
- Md Naemuddin - Shop 065-A  <-- Shop 065 is MISSING!

[User changes year to 2021]
Network tab fetches:
- GET https://akhlaquea01.github.io/records_siwaipatti/2021.json (200 OK)

Dropdown options re-rendered:
- Md Naemuddin - Shop 065    <-- Shop 065 NOW APPEARS dynamically!
```

---

## Detailed Root Cause Analysis

1. **Lazy Loading of Annual JSON Files**:
   In [RentContext.tsx](file:///e:/rent-management/src/context/RentContext.tsx#L456-L461), the app loads only `data.json` and `{currentYear}.json` (e.g. `2026.json`) during `useEffect` on mount.
   
2. **Shop Registry Dependent on In-Memory Loaded Years**:
   In components like [TenantHistory.tsx](file:///e:/rent-management/src/pages/TenantHistory.tsx#L334-L372), the list of selectable shops (`activeShops`) is constructed by iterating through `Object.entries(data.years)`. Because `data.years` only contains `"2026"` on startup, any shop that became inactive or was replaced prior to 2026 is absent from `data.years`.

3. **No Master Shop Manifest File**:
   The static data repository lacks a centralized `master_shops_manifest.json` file that lists all shop IDs, names, active date ranges, and statuses. As a result, the frontend cannot build a complete shop list without loading every year's raw data file.

4. **Shop Renaming & Lineage Loss**:
   When Shop 065 was made inactive in 2022 and superseded by Shop 065-A, the system treated them as separate string keys (`"065"` vs `"065-A"`), breaking history continuity.

---

## Recommended Action Plan & Tasks

### Short-Term Fix (Frontend Only)
- [ ] **Eager Master Pre-fetching in RentContext**: Update [RentContext.tsx](file:///e:/rent-management/src/context/RentContext.tsx) to call `loadAllYearsData()` or fetch available year headers asynchronously during app initialization so that `data.years` contains all shops on initial render.
- [ ] **Fallback Shop List from Advance Transactions**: Merge shop entries from `data.advanceTransactions` into the shop selection dropdown, as `data.json` contains historical shop references even if past year JSON files haven't been fetched yet.

### Long-Term Architectural Fix (Database & ETL Pipeline)
- [ ] **Generate Master Shop Index in PostgreSQL Procedure**: Update the PostgreSQL stored procedure to export a `master_shops_manifest.json` file containing all historical shop metadata:
  ```json
  {
    "shops": [
      { "shopNumber": "065", "name": "Md Naemuddin", "status": "Inactive", "activeYears": ["2019", "2020", "2021", "2022"] },
      { "shopNumber": "065-A", "name": "Md Naemuddin", "status": "Active", "activeYears": ["2023", "2024", "2025", "2026"] }
    ]
  }
  ```
- [ ] **Unified Master Shop Registry in RentContext**: Update `RentContext` to consume `master_shops_manifest.json` on mount, ensuring dropdowns across all pages (`Tenant History`, `Dashboard`, `Reports`, `Advance Tracker`) are fully populated regardless of which year JSON files are loaded.
- [ ] **Shop Linkage/Alias Support**: Add alias support so `065` and `065-A` can optionally be linked for historical ledger views.

---

## Acceptance Criteria
- [ ] On initial page load with year set to 2026 (or "All Years"), selecting the shop dropdown in **Tenant History** displays both active and inactive historical shops (including Shop 065).
- [ ] Selecting Shop 065 automatically fetches and displays historical rent ledgers for 2019–2022 without requiring the user to switch year dropdowns first.
- [ ] Dues, advances, and reports reflect accurate multi-year totals for all historical shops.
