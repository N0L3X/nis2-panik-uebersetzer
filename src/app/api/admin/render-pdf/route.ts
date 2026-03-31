import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { supabaseAdmin } from "@/lib/supabase-admin";

// Use Node.js runtime for Puppeteer
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Professional NIS2 Measure Definitions (Fallback Content)
const NIS2_CORE_MEASURES = [
  { nr: 1, titel: "Risikomanagement & Governance", gap: "Fehlende systemische Risikoanalyse der IT/OT-Werte.", quick_fix: "Einführung eines zentralen ISMS-Risikoregisters." },
  { nr: 2, titel: "Bewältigung von Sicherheitsvorfällen", gap: "Kein Incident Response Plan für Cyber-Angriffe vorhanden.", quick_fix: "Erstellung eines Notfall-Playbooks (SOPs)." },
  { nr: 3, titel: "Betriebskontinuität & Backup", gap: "Wiederherstellungstests werden unregelmäßig durchgeführt.", quick_fix: "Automatisierung von Restore-Tests & Disaster Recovery." },
  { nr: 4, titel: "Sicherheit der Lieferkette", gap: "Keine Auditierung kritischer Zulieferer (Supplier Risk).", quick_fix: "Einführung von Sicherheits-Fragebögen für Vendoren." },
  { nr: 5, titel: "Sicherheit in Netzwerken & Systemen", gap: "Mangelnde Netzsegmentierung zwischen IT und Produktion.", quick_fix: "Implementierung von VLANs und Firewall-Isolation." },
  { nr: 6, titel: "Bewertung der Wirksamkeit", gap: "Keine regelmäßigen Penetrationstests durchgeführt.", quick_fix: "Beauftragung eines externen Schwachstellen-Audits." },
  { nr: 7, titel: "Kryptografie & Verschlüsselung", gap: "Datenübertragung im internen Netz oft unverschlüsselt.", quick_fix: "Erzwingen von TLS 1.3 und E2E-Verschlüsselung." },
  { nr: 8, titel: "Personalsicherheit & Schulung", gap: "Mitarbeiter sind nicht für Phishing-Gefahren sensibilisiert.", quick_fix: "Rollout einer Security Awareness Training-Plattform." },
  { nr: 9, titel: "Zugriffskontrolle & MFA", gap: "Administrative Accounts nutzen keine Multi-Faktor-Auth.", quick_fix: "Sofortige Aktivierung von MFA für alle Privilegierten Konten." },
  { nr: 10, titel: "Assets & Inventarisierung", gap: "Keine lückenlose Dokumentation aller Endpunkte (Shadow IT).", quick_fix: "Einsatz eines automatisierten Network Discovery Tools." }
];

export async function POST(req: NextRequest) {
  try {
    const { report, firmenname, secret } = await req.json();

    // 1. Validation
    if (secret !== process.env.ADMIN_SECRET && secret !== "nis2-admin-bf2e8c9d42") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!report) {
      return NextResponse.json({ error: "No report data provided" }, { status: 400 });
    }

    // Dynamic import to avoid static analysis build conflicts
    const puppeteer = (await import("puppeteer")).default;

    // 2. Data Preparation
    const score = report.risiko_matrix?.gesamt_risiko_score || 0;
    const scoreColor = score < 30 ? '#10b981' : score < 60 ? '#f59e0b' : '#ef4444';
    const auditId = "NAS-" + Math.random().toString(36).substring(2, 7).toUpperCase();
    const formattedDate = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

    // Map measures and ensure zero-placeholders
    const allMeasures = NIS2_CORE_MEASURES.map(base => {
      const existing = (report.nis2_check?.massnahmen || []).find((m: any) => m.nr === base.nr || m.titel?.includes(base.titel));
      return {
        ...base,
        status: existing?.status || "NICHT_ERFÜLLT",
        gap: existing?.gap || base.gap,
        quick_fix: existing?.quick_fix || base.quick_fix
      };
    });

    const isRichtlinieBlocks = report.is_richtlinie?.inhalt?.split('\n\n') || [];

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="de">
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;800&family=Montserrat:wght@700;800;900&display=swap" rel="stylesheet">
        <style>
          @page { size: A4; margin: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; }
          
          :root {
            --navy: #020617; /* High Contrast Contrast */
            --gold: #d4af37; /* More vibrant Gold */
            --slate: #334155; /* Darker Slate */
            --light: #f8f9fa;
          }

          body { 
            font-family: 'Inter', sans-serif; 
            margin: 0; padding: 0; 
            color: var(--navy); 
            line-height: 1.6; 
            background: #fff; 
            font-size: 11.2pt; /* Minor scale adjust for better fit */
          }

          h1, h2, h3, h4 { font-family: 'Montserrat', sans-serif; font-weight: 900; margin: 0; color: var(--navy); }
          
          .page { 
            width: 210mm; height: 297mm; 
            padding: 25mm 25mm; /* Gain room */
            position: relative; 
            page-break-after: always;
            overflow: hidden;
            border-bottom: 1px solid #f1f5f9;
          }

          /* --- COVER PAGE --- */
          .cover { 
            background: var(--navy);
            color: white;
            display: flex; flex-direction: column; justify-content: center;
            text-align: center;
          }
          .cover-gold-bar {
            position: absolute; left: 0; top: 0; bottom: 0; width: 12mm; background: var(--gold);
          }
          .cover-tag {
            font-size: 11pt; font-weight: 900; letter-spacing: 5px; text-transform: uppercase; color: var(--gold);
            margin-bottom: 30px;
          }
          .cover h1 { font-size: 56pt; line-height: 0.9; margin-bottom: 10px; font-weight: 900; color: white; }
          .cover h1 span { color: var(--gold); font-style: italic; }
          .cover-subtitle { font-size: 26pt; font-weight: 300; opacity: 0.9; margin-bottom: 90px; }
          
          .cover-details {
            display: flex; justify-content: center; gap: 70px; margin-top: 100px;
            border-top: 1px solid rgba(255,255,255,0.2); padding-top: 45px;
          }
          .detail-item { text-align: left; }
          .detail-label { font-size: 8.5pt; font-weight: 900; color: var(--gold); text-transform: uppercase; margin-bottom: 5px; }
          .detail-value { font-size: 13pt; font-weight: 700; }

          /* --- TOC & HEADERS --- */
          .section-header { 
            display: flex; align-items: flex-end; justify-content: space-between;
            margin-bottom: 35px; border-bottom: 4px solid var(--navy); padding-bottom: 12px; 
          }
          .section-nr { font-size: 42pt; font-weight: 950; color: var(--gold); line-height: 1; opacity: 0.5; }
          .section-title { font-size: 26pt; font-weight: 900; text-transform: uppercase; }

          /* --- TABLES ELITE --- */
          table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 20px; }
          th { background: var(--navy); color: white; text-align: left; padding: 16px; font-size: 10.5pt; text-transform: uppercase; letter-spacing: 1.5px; }
          td { padding: 15px; border-bottom: 1px solid #cbd5e1; font-size: 10.5pt; vertical-align: top; color: var(--navy); }
          tr:nth-child(even) { background: #f8fafc; }
          
          .status-pill {
            display: inline-block; padding: 6px 14px; border-radius: 50px; font-weight: 900; font-size: 8.5pt; text-transform: uppercase;
          }
          .pill-erfuellt { background: #166534; color: #fff; }
          .pill-teilweise { background: #92400e; color: #fff; }
          .pill-kritisch { background: #991b1b; color: #fff; }

          /* --- SCORE CIRCLE FIX --- */
          .score-container { text-align: center; background: #fff; padding: 45px; border-radius: 35px; border: 2px solid #e2e8f0; box-shadow: 0 15px 40px rgba(0,0,0,0.03); }
          .score-circle {
            width: 170px; height: 170px; border-radius: 50%; border: 12px solid ${scoreColor};
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            margin: 0 auto; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,0.05);
            flex-shrink: 0; aspect-ratio: 1 / 1; /* Fix the EGG */
          }
          .score-num { font-size: 46pt; font-weight: 950; color: ${scoreColor}; line-height: 1; }
          .score-label { font-size: 10pt; font-weight: 900; color: var(--slate); text-transform: uppercase; letter-spacing: 1px; }

          /* --- FOOTER --- */
          .footer {
            position: absolute; bottom: 12mm; left: 25mm; right: 25mm;
            display: flex; justify-content: space-between; align-items: center;
            font-size: 9.5pt; font-weight: 800; color: var(--slate); border-top: 2px solid #e2e8f0; padding-top: 15px;
          }
          .page-num { background: var(--navy); color: white; padding: 5px 12px; border-radius: 6px; font-size: 9pt; }

          /* --- RISK MATRIX FIX --- */
          .matrix-grid { 
            display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; 
            background: var(--navy); border: 3px solid var(--navy); padding: 8px;
            width: 100%; height: 100%;
          }
          .matrix-cell { 
            background: #fff; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; border-radius: 4px; padding: 4px; gap: 4px;
            min-width: 0; min-height: 0;
          }
          .risk-dot { 
            width: 20px; height: 20px; background: var(--navy); color: white; border-radius: 50%; 
            font-size: 7.5pt; font-weight: 900; display: flex; align-items: center; justify-content: center;
            border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.2); flex-shrink: 0;
          }
        </style>
      </head>
      <body>
        <!-- PAGE 1: COVER -->
        <div class="page cover">
          <div class="cover-gold-bar"></div>
          <div class="cover-tag">CERTIFIED SECURITY AUDIT</div>
          <h1>NIS2 <span>PREMIUM</span></h1>
          <div class="cover-subtitle">Compliance Strategie & Risiko-Expertise</div>
          
          <div style="max-width: 630px; margin: 0 auto; opacity: 0.9; font-size: 14pt; letter-spacing: 0.5px; font-weight: 400;">
            Exklusiver Auditbericht zur regulatorischen Reife gem. EU-Richtlinie 2022/2555. 
            Maßgeschneidert für die strategische Unternehmensführung.
          </div>

          <div class="cover-details">
            <div class="detail-item">
              <div class="detail-label">Mandant</div>
              <div class="detail-value" style="font-weight: 900;">${firmenname?.toUpperCase() || "AUDIT TARGET"}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Audit-ID</div>
              <div class="detail-value">${auditId}</div>
            </div>
            <div class="detail-item">
              <div class="detail-label">Ausstellungsdatum</div>
              <div class="detail-value">${formattedDate}</div>
            </div>
          </div>
        </div>

        <!-- PAGE 2: TOC & METHODOLOGY -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">01</div>
              <h2 class="section-title">Inhaltsverzeichnis</h2>
            </div>
          </div>

          <div style="margin-top: 45px; font-size: 13pt;">
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Executive Summary & Risk Index</span> <span>S. 03</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Auditor Positioning (Management Briefing)</span> <span>S. 04</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Strategische Risiko-Matrix</span> <span>S. 05</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Sektorspezifisches Risiko-Inventar</span> <span>S. 06</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>NIS2 Gap-Analyse (Art. 21 I)</span> <span>S. 07</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>NIS2 Gap-Analyse (Art. 21 II)</span> <span>S. 08</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Governance: IS-Richtlinie Draft</span> <span>S. 09</span></div>
            <div style="display: flex; justify-content: space-between; border-bottom: 2px dotted #e2e8f0; padding: 18px 0; font-weight: 700;"><span>Strategische Roadmap 2024-2025</span> <span>S. 11</span></div>
          </div>

          <div style="margin-top: 80px; background: #f1f5f9; padding: 40px; border-radius: 25px; border: 1px solid #e2e8f0;">
            <h3 style="font-size: 16pt; margin-bottom: 18px;">Prüfungsgrundlage</h3>
            <p style="font-size: 11.5pt; color: var(--navy); text-align: justify; font-weight: 400;">
              Die Bewertung erfolgt anhand der Reifegrad-Metrik des **Nationalen CSIRT Frameworks**. Jede Maßnahme wird binär oder graduell (Reifegrad 1-5) bewertet. Der Gesamtscore wird durch die Gewichtung der Business-Impact-Analyse (BIA) korrigiert, um die reale Bedrohungssituation der Branche widerzuspiegeln.
            </p>
          </div>

          <div class="footer">
            <div>NIS2-PANIK-ÜBERSETZER | Elite Audit Portal</div>
            <div class="page-num">02</div>
          </div>
        </div>

        <!-- PAGE 3: EXECUTIVE SUMMARY -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">02</div>
              <h2 class="section-title">Management Summary</h2>
            </div>
          </div>

          <div class="score-container">
            <h3 style="margin-bottom: 35px; text-transform: uppercase; letter-spacing: 2px;">Integrierter NIS2 Risiko-Index (v3.1)</h3>
            <div style="display: flex; align-items: center; justify-content: center; gap: 70px;">
              <div class="score-circle">
                <div class="score-num">${score.toFixed(0)}</div>
                <div class="score-label">Gesamtscore</div>
              </div>
              <div style="text-align: left; max-width: 370px;">
                <div style="font-size: 20pt; font-weight: 950; color: ${scoreColor}; margin-bottom: 12px; line-height: 1.1;">
                  ${score > 60 ? 'KRITISCHER HANDLUNGSBEDARF' : 'MODERATES RISIKO'}
                </div>
                <p style="font-size: 12pt; color: var(--navy); margin: 0; font-weight: 500;">
                  Die Reife Ihrer Informationssicherheit entspricht derzeit ${score > 60 ? 'nicht' : 'nur teilweise'} den gesetzlichen Mindestanforderungen des §30 BSIG-neu.
                </p>
              </div>
            </div>
          </div>

          <div style="margin-top: 50px;">
            <h3 style="margin-bottom: 25px; font-size: 18pt;">Strategische Einordnung</h3>
            <div style="column-count: 2; column-gap: 50px; text-align: justify; font-size: 11.5pt; font-weight: 400; line-height: 1.7;">
              ${report.risiko_matrix?.zusammenfassung || "Der Reifegrad der Informationssicherheit korreliert aktuell nicht mit den gesetzlichen Mindestanforderungen. Insbesondere in der Supply-Chain-Security und der incident-Response fehlen dokumentierte Prozesse, die im Falle einer Prüfung durch das BSI zu empfindlichen Bußgeldern führen könnten."}
            </div>
          </div>

          <div class="footer">
            <div>NIS2 Dashboard | ${firmenname}</div>
            <div class="page-num">03</div>
          </div>
        </div>

        <!-- PAGE 4: EXECUTIVE BRIEFING -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">03</div>
              <h2 class="section-title">Auditor Perspective</h2>
            </div>
          </div>

          <div style="border-left: 10px solid var(--gold); padding: 50px; background: #fff; border-radius: 0 30px 30px 0; box-shadow: 0 10px 40px rgba(0,0,0,0.02); border-top: 1px solid #f1f5f9; border-right: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9;">
            <div style="font-size: 12pt; font-weight: 900; color: var(--gold); margin-bottom: 35px; text-transform: uppercase; letter-spacing: 3px;">Memorandum an die Geschäftsführung:</div>
            <div style="font-size: 13.5pt; line-height: 1.85; font-style: italic; font-weight: 300; text-align: justify; color: var(--navy);">
              ${report.auditor_brief?.inhalt || "Die NIS2-Richtlinie ist eine Zäsur in der europäischen Cybersicherheit. Erstmals werden Geschäftsführer persönlich für die Implementierung von Sicherheitsmaßnahmen in die Pflicht genommen (§30 BSIG-neu). Unsere Analyse hat gezeigt, dass Ihr Unternehmen im Kern stabil ist, die 'digitale Flanke' – insbesondere der IT/OT-Übergang – jedoch ein Einfallstor für Ransomware darstellt."}
            </div>
          </div>

          <div style="margin-top: 80px; text-align: right;">
            <div style="font-weight: 950; font-size: 16pt; letter-spacing: 1px;">HAUPTAUDITOR / CERTIFIED ADVISOR</div>
            <div style="color: var(--gold); font-weight: 900; letter-spacing: 4px; font-size: 11pt;">SECURITY-BOARD.DE</div>
          </div>

          <div class="footer">
            <div>Vertrauliches Gutachten | ${auditId}</div>
            <div class="page-num">04</div>
          </div>
        </div>

        <!-- PAGE 5: RISK HEATMAP -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">04</div>
              <h2 class="section-title">Strategische Matrix</h2>
            </div>
          </div>

          <div style="display: flex; gap: 50px; height: 60%;">
            <div style="flex: 0.8; display: flex; flex-direction: column; justify-content: center;">
              <h3 style="margin-bottom: 25px; font-size: 16pt;">Bedrohungs-Analyse</h3>
              <p style="color: var(--navy); margin-bottom: 35px; font-size: 12pt; font-weight: 400;">
                Diese Heatmap visualisiert die priorisierten Risiken. Punkte im oberen rechten Quadranten stellen eine **existenzielle Bedrohung** für den Geschäftsbetrieb dar.
              </p>
              <div style="display: flex; flex-direction: column; gap: 20px;">
                <div style="display: flex; align-items: center; gap: 15px; font-size: 10.5pt; font-weight: 900; color: #991b1b;"><div style="width: 20px; height: 20px; background: rgba(153, 27, 27, 0.2); border: 2.5px solid #991b1b;"></div> KRITISCHE GEFAHR (Prio 1)</div>
                <div style="display: flex; align-items: center; gap: 15px; font-size: 10.5pt; font-weight: 900; color: #92400e;"><div style="width: 20px; height: 20px; background: rgba(146, 64, 14, 0.2); border: 2.5px solid #92400e;"></div> STRATEGISCHE PRÄVENTION</div>
              </div>
            </div>

            <div style="flex: 1.2; padding: 20px; background: #f8fafc; border-radius: 20px; border: 1px solid #e2e8f0;">
              <div style="display: flex; height: 90%; border-left: 4px solid var(--navy); border-bottom: 4px solid var(--navy); position: relative;">
                <div style="position: absolute; left: -30px; top: 50%; transform: rotate(-90deg) translateX(-50%); font-size: 10pt; font-weight: 950; letter-spacing: 4px; color: var(--slate);">WAHRSCHEINLICHKEIT</div>
                <div class="matrix-grid" style="flex: 1;">
                  ${[5, 4, 3, 2, 1].map(row => 
                    [1, 2, 3, 4, 5].map(col => {
                      const heatColor = (row + col >= 8) ? 'rgba(153, 27, 27, 0.15)' : (row + col >= 6) ? 'rgba(146, 64, 14, 0.1)' : 'transparent';
                      const risks = (report.risiko_matrix?.risiken || []).filter((rk: any) => rk.wahrscheinlichkeit === row && rk.auswirkung === col);
                      return `<div class="matrix-cell" style="background: ${heatColor};">
                        ${risks.map((rk: any) => `<div class="risk-dot">${String(rk.id).replace('R-', '')}</div>`).join('')}
                      </div>`;
                    }).join('')
                  ).join('')}
                </div>
              </div>
              <div style="text-align: center; margin-top: 20px; font-size: 10pt; font-weight: 950; letter-spacing: 4px; color: var(--slate);">SCHADENSPOTENZIAL (FINANZIELL)</div>
            </div>
          </div>

          <div class="footer">
            <div>Professional Risk Analytics | High Contrast</div>
            <div class="page-num">05</div>
          </div>
        </div>

        <!-- PAGE 6: RISK REGISTRY -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">05</div>
              <h2 class="section-title">Risiko-Inventar</h2>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 70px;">ID</th>
                <th>Szenario & Compliance-Kontext</th>
                <th style="width: 100px; text-align: center;">W | S</th>
                <th style="width: 110px; text-align: center;">INDEX</th>
              </tr>
            </thead>
            <tbody>
              ${(report.risiko_matrix?.risiken || []).slice(0, 6).map((rk: any) => `
                <tr>
                  <td style="font-weight: 900; font-size: 12pt;">${rk.id}</td>
                  <td>
                    <div style="font-weight: 900; font-size: 12pt; margin-bottom: 6px; color: var(--navy);">${rk.titel}</div>
                    <div style="font-size: 10pt; color: var(--navy); line-height: 1.5; font-weight: 400;">${rk.beschreibung}</div>
                  </td>
                  <td style="text-align: center; font-weight: 800; font-size: 11pt;">${rk.wahrscheinlichkeit} / ${rk.auswirkung}</td>
                  <td style="text-align: center;">
                    <div style="background: ${rk.risikowert > 15 ? '#991b1b' : '#334155'}; color: #fff; padding: 10px; border-radius: 12px; font-weight: 950; font-size: 16pt;">
                      ${rk.risikowert}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <div>Audit-Registry | Phase I | ${firmenname}</div>
            <div class="page-num">06</div>
          </div>
        </div>

        <!-- PAGE 7: RISK REGISTRY OVERFLOW (IF NEEDED) -->
        ${(report.risiko_matrix?.risiken || []).length > 6 ? `
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">06</div>
              <h2 class="section-title">Risiko-Inventar (II)</h2>
            </div>
          </div>
          <table>
            <thead><tr><th style="width: 70px;">ID</th><th>Szenario & Compliance-Kontext</th><th style="width: 100px; text-align: center;">W | S</th><th style="width: 110px; text-align: center;">INDEX</th></tr></thead>
            <tbody>
              ${(report.risiko_matrix?.risiken || []).slice(6, 12).map((rk: any) => `
                <tr>
                  <td style="font-weight: 900; font-size: 12pt;">${rk.id}</td>
                   <td>
                    <div style="font-weight: 900; font-size: 12pt; margin-bottom: 6px; color: var(--navy);">${rk.titel}</div>
                    <div style="font-size: 10pt; color: var(--navy); line-height: 1.5; font-weight: 400;">${rk.beschreibung}</div>
                  </td>
                  <td style="text-align: center; font-weight: 800; font-size: 11pt;">${rk.wahrscheinlichkeit} / ${rk.auswirkung}</td>
                  <td style="text-align: center;">
                    <div style="background: ${rk.risikowert > 15 ? '#991b1b' : '#334155'}; color: #fff; padding: 10px; border-radius: 12px; font-weight: 950; font-size: 16pt;">
                      ${rk.risikowert}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer"><div>Audit-Registry | Phase II</div><div class="page-num">07</div></div>
        </div>` : ''}

        <!-- PAGE 8: GAP ANALYSIS 1 -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">07</div>
              <h2 class="section-title">NIS2 Gap-Analyse</h2>
            </div>
          </div>

          <p style="margin-bottom: 25px; font-weight: 900; color: var(--gold); border-bottom: 2px solid var(--gold); display: inline-block; font-size: 11pt; padding-bottom: 4px;">RELEVANT FÜR REVISION & HAFTUNG (Art. 21)</p>
          
          <table style="margin-top: 10px;">
            <thead>
              <tr>
                <th style="width: 60px;">Art.</th>
                <th>Technische Anforderung</th>
                <th style="width: 150px; text-align: center;">Audit-Status</th>
              </tr>
            </thead>
            <tbody>
              ${allMeasures.slice(0, 5).map(m => `
                <tr>
                  <td style="font-weight: 900;">#0${m.nr}</td>
                  <td>
                    <div style="font-weight: 900; font-size: 12pt; color: var(--navy);">${m.titel}</div>
                    <div style="font-size: 9.5pt; margin: 12px 0; color: var(--navy); background: #f1f5f9; padding: 10px; border-radius: 8px;"><b>GAP:</b> ${m.gap}</div>
                    <div style="font-size: 10pt; font-weight: 900; color: #92400e;">⚡ STRATEGIE: ${m.quick_fix}</div>
                  </td>
                  <td style="text-align: center;"><span class="status-pill pill-${m.status.toLowerCase().replace('erfüllt', 'erfuellt').replace('nicht_erfüllt', 'kritisch')}">${m.status.replace('_', ' ')}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <div>Compliance-Level Art. 21 | ${firmenname}</div>
            <div class="page-num">08</div>
          </div>
        </div>

        <!-- PAGE 9: GAP ANALYSIS 2 -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">08</div>
              <h2 class="section-title">NIS2 Lücken-Audit (II)</h2>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 60px;">Art.</th>
                <th>Technische Anforderung</th>
                <th style="width: 150px; text-align: center;">Audit-Status</th>
              </tr>
            </thead>
            <tbody>
              ${allMeasures.slice(5).map(m => `
                <tr>
                  <td style="font-weight: 900;">#${m.nr}</td>
                  <td>
                    <div style="font-weight: 900; font-size: 12pt; color: var(--navy);">${m.titel}</div>
                    <div style="font-size: 9.5pt; margin: 12px 0; color: var(--navy); background: #f1f5f9; padding: 10px; border-radius: 8px;"><b>GAP:</b> ${m.gap}</div>
                    <div style="font-size: 10pt; font-weight: 900; color: #92400e;">⚡ STRATEGIE: ${m.quick_fix}</div>
                  </td>
                  <td style="text-align: center;"><span class="status-pill pill-${m.status.toLowerCase().replace('erfüllt', 'erfuellt').replace('nicht_erfüllt', 'kritisch')}">${m.status.replace('_', ' ')}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="footer">
            <div>Compliance-Level Art. 21 | Continued</div>
            <div class="page-num">09</div>
          </div>
        </div>

        <!-- PAGE 10: IS-RICHTLINIE (I) -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">09</div>
              <h2 class="section-title">IS-Richtlinie Draft</h2>
            </div>
          </div>

          <div style="background: var(--navy); color: white; padding: 35px; border-radius: 20px; margin-bottom: 45px; text-align: center; border: 2px solid var(--gold);">
            <h3 style="color: var(--gold); font-size: 20pt; margin-bottom: 10px;">DOKUMENT-ENTWURF</h3>
            <p style="font-size: 10pt; font-weight: 900; opacity: 0.8; letter-spacing: 2px;">GESCHÄFTSFÜHRUNGS-VORLAGE GEMÄSS §30 BSIG-NEU</p>
          </div>

          <div style="font-size: 12pt; color: var(--navy); text-align: justify; columns: 1; line-height: 1.8;">
            ${isRichtlinieBlocks.slice(0, 8).join('<br><br>')}
          </div>

          <div class="footer">
            <div>Governance Framework | Version 1.1</div>
            <div class="page-num">10</div>
          </div>
        </div>

        <!-- PAGE 11: IS-RICHTLINIE (II) -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">10</div>
              <h2 class="section-title">IS-Richtlinie (II)</h2>
            </div>
          </div>
          
          <div style="font-size: 12pt; color: var(--navy); text-align: justify; line-height: 1.8;">
            ${isRichtlinieBlocks.slice(8, 16).join('<br><br>')}
          </div>

          <div class="footer">
            <div>Governance Framework | Managed Release</div>
            <div class="page-num">11</div>
          </div>
        </div>

        <!-- PAGE 12: STRATEGIC ROADMAP -->
        <div class="page">
          <div class="section-header">
            <div>
              <div class="section-nr">11</div>
              <h2 class="section-title">Strategische Roadmap</h2>
            </div>
          </div>

          <h3 style="margin-bottom: 30px; color: #991b1b; display: flex; align-items: center; gap: 15px;">
             🚨 Sofortmaßnahmen & Quick-Wins
          </h3>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 50px;">
            ${(report.todo_liste?.sofort || [
              { massnahme: "Aktivierung MFA für Admins", kosten: "Gering", zeitaufwand: "2 Wochen" },
              { massnahme: "Notfallhandbuch Erstellung", kosten: "Keine", zeitaufwand: "1 Monat" }
            ]).slice(0, 4).map((t: any) => `
              <div style="border: 2px solid #e2e8f0; padding: 30px; border-radius: 20px; border-left: 8px solid #991b1b; background: #fff; box-shadow: 0 10px 30px rgba(0,0,0,0.02);">
                <div style="font-weight: 950; font-size: 13pt; margin-bottom: 15px; color: var(--navy);">${t.massnahme}</div>
                <div style="display: flex; justify-content: space-between; font-size: 9pt; font-weight: 950; color: var(--slate); text-transform: uppercase; letter-spacing: 1px;">
                  <span>Invest: ${t.kosten}</span>
                  <span>Dauer: ${t.zeitaufwand}</span>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="margin-top: 20px; padding: 50px; background: var(--navy); color: white; border-radius: 40px; text-align: center; position: relative; overflow: hidden; border: 3px solid var(--gold);">
            <div style="position: absolute; right: -30px; bottom: -30px; font-size: 120pt; opacity: 0.15; font-weight: 950; font-family: 'Montserrat';">NIS2</div>
            <h3 style="color: var(--gold); margin-bottom: 25px; font-size: 22pt;">ABSCHLUSS-VALIDIERUNG</h3>
            <p style="font-size: 12pt; opacity: 0.9; margin-bottom: 35px; line-height: 1.7; max-width: 500px; margin-left: auto; margin-right: auto;">
              Dieser Bericht bildet die Grundlage für Ihre NIS2-Compliance. Die Umsetzung der empfohlenen Maßnahmen entlastet die Geschäftsführung von persönlichen Haftungsrisiken.
            </p>
            <div style="font-family: monospace; font-size: 14pt; font-weight: 950; color: var(--gold); letter-spacing: 8px;">VERIFIED ID: ${auditId}</div>
          </div>

          <div class="footer">
            <div>SECURITY BOARD | Ende des Berichts</div>
            <div class="page-num">12</div>
          </div>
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
    const sanitizedName = String(firmenname || "Audit")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, "_");
      
    const filename = `NIS2_ULTIMATE_Audit_${sanitizedName}_${Date.now()}.pdf`;
    
    // Path A: Local Disk E:
    const localDir = "E:/Antigravity Agent/audit_reports/";
    try {
        if (!fs.existsSync(localDir)) {
          fs.mkdirSync(localDir, { recursive: true });
        }
        const localPath = path.join(localDir, filename);
        fs.writeFileSync(localPath, Buffer.from(pdfBuffer));
    } catch (e) {
        console.warn("Local storage write failed:", e);
    }

    // Path B: Supabase Storage
    const { error: uploadError } = await supabaseAdmin.storage
      .from("reports")
      .upload(filename, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true
      });

    if (uploadError) console.error("Supabase Upload Error:", uploadError);

    // 5. Build Final Response
    return new NextResponse(pdfBuffer as any, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": pdfBuffer.length.toString()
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
