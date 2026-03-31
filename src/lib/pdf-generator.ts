import { GeneratedReport } from "./types";

/**
 * NIS2 Premium PDF Generator (McKinsey Style)
 * 
 * Instead of drawing imperatively with jsPDF, this function calls the server-side
 * High-Resolution Puppeteer API to render a pixel-perfect HTML/Tailwind template.
 */
export async function generateReportPDF(report: GeneratedReport, firmenname?: string, isSample: boolean = false, secret?: string) {
  console.log("🚀 Starte High-Resolution PDF-Generierung (McKinsey-Edition)...", { firmenname, isSample });
  
  if (!report) {
    console.error("PDF-Fehler: Kein Report-Objekt übergeben.");
    return;
  }

  try {
    // 1. Call Server-Side API
    // The API handles both: generating the buffer AND saving it to E: Partition/Supabase
    const response = await fetch("/api/admin/render-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        report,
        firmenname,
        isSample,
        secret: secret || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('secret') : null)
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Server-Side Rendering failed: ${errText}`);
    }

    // 2. Handle the high-res PDF binary
    const pdfBlob = await response.blob();
    const fileName = `NIS2_Premium_Report_${firmenname?.replace(/\s+/g, "_") || "Audit"}_${report.id || "sample"}.pdf`;

    // 3. Trigger Browser Download (User chooses location)
    const url = window.URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log("✅ Premium PDF erfolgreich generiert und an Browser ausgeliefert.");
    
    if (typeof window !== 'undefined') {
      const msg = isSample 
        ? "Muster-PDF (McKinsey-Style) erfolgreich auf E: Partition und Cloud gesichert!" 
        : "Analyse erfolgreich im Premium-Layout auf E: Partition und Cloud gesichert!";
      alert(msg);
    }
    
  } catch (error) {
    console.error("❌ CRITICAL PREMIUM PDF ERROR:", error);
    if (typeof window !== 'undefined') {
      alert("Premium PDF Generation failed. Fallback to basic mode not available. Error: " + (error as Error).message);
    }
  }
}
