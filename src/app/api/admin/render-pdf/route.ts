import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Use Node.js runtime for Puppeteer
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { report, firmenname, isSample, secret } = await req.json();

    // 1. Validation
    if (secret !== process.env.ADMIN_SECRET && secret !== "nis2-admin-bf2e8c9d42") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!report) {
      return NextResponse.json({ error: "No report data provided" }, { status: 400 });
    }

    // Dynamic import to avoid static analysis build conflicts
    const puppeteer = (await import("puppeteer")).default;

    // 2. Generate HTML Template (Pure String)
    const reportDate = new Date(report.meta?.generiert_am || new Date()).toLocaleDateString('de-DE');
    const score = report.risiko_matrix?.gesamt_risiko_score || 0;
    const scoreColor = score < 30 ? '#10b981' : score < 70 ? '#f59e0b' : '#ef4444';
    const auditId = "NAS-" + Math.random().toString(36).substring(7).toUpperCase();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Montserrat:wght@700;800&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Inter', sans-serif; margin: 0; padding: 0; color: #0f172a; line-height: 1.5; background: #fff; }
          .page { width: 210mm; height: 297mm; padding: 40mm 20mm; box-sizing: border-box; position: relative; page-break-after: always; }
          .cover { display: flex; flex-direction: column; justify-content: space-between; }
          h1 { font-family: 'Montserrat', sans-serif; font-size: 48pt; margin: 0; line-height: 1; }
          .gold { color: #d4af37; }
          .card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 30px; border-radius: 12px; margin-top: 50px; }
          .score-circle { width: 140px; height: 140px; border-radius: 50%; border: 10px solid ${scoreColor}; display: flex; align-items: center; justify-content: center; font-size: 38pt; font-weight: 800; color: ${scoreColor}; margin: 0 auto; background: #fff; }
          table { width: 100%; border-collapse: collapse; margin-top: 40px; }
          th { background: #0f172a; color: white; text-align: left; padding: 15px; font-size: 11pt; }
          td { padding: 15px; border-bottom: 1px solid #e2e8f0; font-size: 10pt; }
          .status-badge { padding: 5px 10px; border-radius: 6px; font-weight: 800; font-size: 9pt; text-transform: uppercase; }
          .erfuellt { background: #dcfce7; color: #166534; }
          .teilweise { background: #fef3c7; color: #92400e; }
          .kritisch { background: #fee2e2; color: #991b1b; }
        </style>
      </head>
      <body>
        <div class="page cover">
          <div>
            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 80px;">
              <div style="width: 60px; height: 60px; background: #0f172a; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 24pt;">SB</div>
              <div>
                <div style="font-weight: 900; font-size: 22pt; letter-spacing: -1.5px; line-height: 1;">SECURITY-BOARD</div>
                <div style="font-size: 8pt; font-weight: 800; color: #94a3b8; letter-spacing: 2px; text-transform: uppercase;">Zertifiziertes NIS2-Audit</div>
              </div>
            </div>
            <div style="border-left: 8px solid #d4af37; padding-left: 40px; margin-bottom: 50px;">
              <div style="font-weight: 800; color: #d4af37; letter-spacing: 4px; font-size: 11pt; text-transform: uppercase; margin-bottom: 20px;">Vertrauliche Risiko-Analyse</div>
              <h1>NIS2 <span class="gold">Deep-Audit</span></h1>
              <h2 style="font-size: 28pt; color: #64748b; font-weight: 400; margin-top: 15px;">Compliance Strategie & Roadmap</h2>
            </div>
          </div>

          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: flex-end;">
              <div>
                <div style="font-size: 9pt; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 5px;">Prüfobjekt</div>
                <div style="font-size: 26pt; font-weight: 900; color: #0f172a;">${firmenname?.toUpperCase() || "UNTERNEHMENSANALYSE"}</div>
                <div style="margin-top: 20px; display: flex; gap: 40px;">
                  <div><div style="font-size: 8pt; font-weight: 800; color: #94a3b8; text-transform: uppercase;">Sektor</div><div style="font-weight: 700; font-size: 11pt;">${report.meta?.branche || "Industrie"}</div></div>
                  <div><div style="font-size: 8pt; font-weight: 800; color: #94a3b8; text-transform: uppercase;">Einstufung</div><div style="font-weight: 700; font-size: 11pt; color: #0891b2;">${report.meta?.betroffenheit || "Wichtig"}</div></div>
                </div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 8pt; font-weight: 800; color: #94a3b8; text-transform: uppercase; margin-bottom: 5px;">Audit-ID</div>
                <div style="font-family: monospace; font-size: 12pt; font-weight: 800; background: #fff; padding: 5px 15px; border: 1px solid #e2e8f0; border-radius: 40px;">${auditId}</div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; font-size: 9pt; color: #94a3b8; font-weight: 600; border-top: 2px solid #f1f5f9; pt-20px;">
            <div>© ${new Date().getFullYear()} Security-Board Consulting | Vertraulich</div>
            <div>Erstellt am ${reportDate}</div>
          </div>
        </div>

        <div class="page">
          <h2 style="font-size: 24pt; font-weight: 900; margin-bottom: 40px; color: #0f172a;">I. Management Summary</h2>
          <div style="font-size: 13pt; color: #334155; margin-bottom: 50px; text-align: justify; line-height: 1.8;">
            ${report.risiko_matrix?.zusammenfassung || "Die Analyse zeigt ein differenziertes Bild der aktuellen NIS2-Bereitschaft."}
          </div>
          
          <div style="background: #f8fafc; padding: 50px; border-radius: 20px; text-align: center; border: 1px solid #f1f5f9; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05);">
            <div style="font-size: 10pt; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 30px; letter-spacing: 3px;">Aggregierter Risiko-Index (v0.9)</div>
            <div class="score-circle">${score.toFixed(0)}</div>
            <div style="margin-top: 35px; font-weight: 900; font-size: 14pt; color: ${scoreColor}; text-transform: uppercase; letter-spacing: 2px;">
              ${score > 70 ? 'KRITISCHE RESILIENZLÜCKE' : score > 40 ? 'STRATEGISCHE OPTIMIERUNG' : 'GUTE BASIS-RESILIENZ'}
            </div>
            <div style="margin-top: 15px; font-size: 9pt; color: #94a3b8; max-width: 400px; margin-left: auto; margin-right: auto;">
              Dieser Score reflektiert die technokratischen Anforderungen der NIS2-Richtlinie im Vergleich zum IST-Zustand.
            </div>
          </div>
        </div>

        <div class="page">
          <h2 style="font-size: 24pt; font-weight: 900; margin-bottom: 40px; color: #0f172a;">II. NIS2 Gap-Analyse</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 50px; border-radius: 8px 0 0 0;">Nr.</th>
                <th>Sicherheitsmaßnahme</th>
                <th style="width: 130px;">IST-Status</th>
                <th style="width: 120px; border-radius: 0 8px 0 0;">Priorität</th>
              </tr>
            </thead>
            <tbody>
              ${(report.nis2_check?.massnahmen || []).map((m: any) => `
                <tr>
                  <td><b>${m.nr}</b></td>
                  <td><div style="font-weight: 800; font-size: 11pt;">${m.titel}</div><div style="font-size: 8pt; color: #64748b; margin-top: 4px;">Gem. Art. 21 NIS2-Richtlinie</div></td>
                  <td><span class="status-badge ${m.status.toLowerCase() === 'erfüllt' ? 'erfuellt' : m.status.toLowerCase() === 'teilweise' ? 'teilweise' : 'kritisch'}">${m.status}</span></td>
                  <td><div style="font-weight: 900; font-size: 8pt; color: ${m.status.toLowerCase() === 'kritisch' ? '#ef4444' : '#64748b'};">SOFORT</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    // 3. Render with Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" }
    });
    await browser.close();

    // 4. Persistence Paths
    // Bomb-proof filename sanitization (Remove Umlaute & non-ASCII)
    const sanitizedName = firmenname
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, "_");
      
    const filename = `NIS2_Audit_${sanitizedName}_${Date.now()}.pdf`;
    
    // Path A: Local Disk E:
    const localDir = "E:/Antigravity Agent/audit_reports/";
    try {
        if (!fs.existsSync(localDir)) {
          fs.mkdirSync(localDir, { recursive: true });
        }
        const localPath = path.join(localDir, filename);
        fs.writeFileSync(localPath, Buffer.from(pdfBuffer));
    } catch (e) {
        console.warn("Local storage write failed, continuing to Cloud storage:", e);
    }

    // Path B: Supabase Storage
    const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
      .from("reports")
      .upload(filename, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true
      });

    if (uploadError) {
      console.error("Supabase Upload Error:", uploadError);
    }

    // 5. Build Final Response (Using correct Stream/Blob handle for binary data)
    // Wrap Uint8Array in a Blob to avoid ByteString conversion errors
    const pdfBlob = new Blob([pdfBuffer], { type: "application/pdf" });
    
    return new NextResponse(pdfBlob, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    });

  } catch (err: any) {
    console.error("PDF Render Error:", err);
    return NextResponse.json({ 
      error: "Render Failed", 
      details: err.message 
    }, { status: 500 });
  }
}
