import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 295;
const A4_MARGIN_MM = 10;

/**
 * Renders a set of page HTML fragments (each a `page-break-after`-styled div,
 * as produced by a page's own "createPaginatedHTMLTables"-style builder) into
 * a multi-page A4 PDF, one html2canvas capture per page, centered on the page.
 */
export async function exportPagedHtmlToPdf(pagesHtml: string, filename: string): Promise<void> {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = pagesHtml;
  tempDiv.style.position = "absolute";
  tempDiv.style.left = "-9999px";
  tempDiv.style.top = "-9999px";
  document.body.appendChild(tempDiv);

  try {
    const pdf = new jsPDF("portrait", "mm", "a4");
    const contentWidth = A4_WIDTH_MM - 2 * A4_MARGIN_MM;
    const pageElements = tempDiv.querySelectorAll('div[style*="page-break-after"]');

    for (let i = 0; i < pageElements.length; i++) {
      if (i > 0) {
        pdf.addPage();
      }

      const pageContainer = document.createElement("div");
      pageContainer.appendChild(pageElements[i].cloneNode(true));
      pageContainer.style.position = "absolute";
      pageContainer.style.left = "-9999px";
      pageContainer.style.top = "-9999px";
      pageContainer.style.width = "210mm";
      document.body.appendChild(pageContainer);

      try {
        const canvas = await html2canvas(pageContainer, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          width: 794, // A4 width in pixels at 96 DPI
          height: 1123, // A4 height in pixels at 96 DPI
        });

        const imgData = canvas.toDataURL("image/png");
        const imgHeight = (canvas.height * A4_WIDTH_MM) / canvas.width;
        const yOffset = (A4_HEIGHT_MM - imgHeight) / 2;
        pdf.addImage(imgData, "PNG", A4_MARGIN_MM, yOffset, contentWidth, imgHeight);
      } finally {
        document.body.removeChild(pageContainer);
      }
    }

    pdf.save(filename);
  } finally {
    document.body.removeChild(tempDiv);
  }
}

/**
 * Renders a single HTML fragment once, then slices the resulting tall canvas
 * across as many A4 pages as needed (position offset per page), as used by
 * TenantHistory's single-shop rent summary export.
 */
export async function exportSlicedHtmlToPdf(sourceHtml: string, filename: string): Promise<void> {
  const tempDiv = document.createElement("div");
  tempDiv.style.position = "absolute";
  tempDiv.style.left = "-9999px";
  tempDiv.style.top = "-9999px";
  tempDiv.style.width = "210mm"; // A4 width
  tempDiv.style.backgroundColor = "white";
  tempDiv.style.padding = "15px";
  tempDiv.style.fontFamily = "Arial, sans-serif";
  tempDiv.innerHTML = sourceHtml;
  document.body.appendChild(tempDiv);

  try {
    const canvas = await html2canvas(tempDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png", 1.0);
    const pdf = new jsPDF("portrait", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const ratio = canvas.width / pdfWidth;
    const imgHeight = canvas.height / ratio;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = -heightLeft;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(filename);
  } finally {
    document.body.removeChild(tempDiv);
  }
}
