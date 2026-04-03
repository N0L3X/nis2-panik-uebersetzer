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
    
  } catch (error) {
    console.error("❌ CRITICAL PREMIUM PDF ERROR:", error);
    throw error;
  }
}

export async function generateReportHTML(report: GeneratedReport, firmenname?: string, isSample: boolean = false, secret?: string, preview: boolean = true) {
  console.log("🚀 Starte HTML-Report-Generierung...", { firmenname, isSample, preview });
  
  if (!report) {
    return;
  }

  try {
    const response = await fetch("/api/admin/render-html", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        report,
        firmenname,
        secret: secret || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('secret') : null)
      })
    });

    if (!response.ok) {
      throw new Error(`Server-Side Rendering failed`);
    }

    const htmlText = await response.text();
    
    if (preview) {
      const win = window.open("", "_blank");
      if (win) {
        win.document.write(htmlText);
        win.document.close();
      }
    } else {
      const htmlBlob = new Blob([htmlText], { type: 'text/html' });
      const fileName = `NIS2_Premium_Report_${firmenname?.replace(/\s+/g, "_") || "Audit"}_${report.id || "sample"}.html`;
      const url = window.URL.createObjectURL(htmlBlob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    }
    
  } catch (error) {
    console.error("❌ HTML ERROR:", error);
  }
}
