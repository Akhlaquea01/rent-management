import * as XLSX from "xlsx";

/**
 * Wraps a worksheet into a new workbook and triggers a download.
 * The two pages that export XLSX build their worksheet very differently
 * (styled aoa_to_sheet vs plain json_to_sheet), so only this shared
 * "wrap + write" boilerplate is extracted, not the sheet-building logic.
 */
export function downloadWorkbookSheet(ws: XLSX.WorkSheet, sheetName: string, filename: string): void {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}
