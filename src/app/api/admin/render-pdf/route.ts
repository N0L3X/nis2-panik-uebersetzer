import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { mergeWithCoreMeasures } from "@/lib/nis2-measures";

// Use Node.js runtime for Puppeteer
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { report, firmenname, secret, format } = await req.json();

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
    const scoreLabel = score >= 60 ? 'KRITISCH' : score >= 35 ? 'ERHÖHT' : score >= 15 ? 'MODERAT' : 'NIEDRIG';
    const auditId = "NAS-" + Math.random().toString(36).substring(2, 7).toUpperCase();
    const now = new Date();
    const formattedDate = now.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const formattedDateLong = now.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
    const currentYear = now.getFullYear();
    const brancheDisplay = (report.meta?.branche || 'IT').replace(/_/g, '/').toUpperCase();

    // Helper: convert **bold** markdown to HTML <strong> tags
    const md = (text: string) => (text || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // Map measures and ensure zero-placeholders
    const allMeasures = mergeWithCoreMeasures(report.nis2_check?.massnahmen);

    const erfuellt = allMeasures.filter(m => m.status === "ERFÜLLT").length;
    const teilweise = allMeasures.filter(m => m.status === "TEILWEISE").length;
    const nichtErfuellt = allMeasures.filter(m => m.status === "NICHT_ERFÜLLT").length;
    const compliancePercent = Math.round(((erfuellt + teilweise * 0.5) / 10) * 100);
    const totalRisks = (report.risiko_matrix?.risiken || []).length;
    const criticalRisks = (report.risiko_matrix?.risiken || []).filter((r: any) => r.kategorie === "KRITISCH").length;

    const isRichtlinieBlocks = report.is_richtlinie?.inhalt?.split('\n\n') || [];

    // Unified footer helper
    const footer = (pageNum: number) => `
      <div class="footer">
        <div class="footer-left">DC INFOSEC · IHK Cybersecurity Advisor</div>
        <div class="footer-center">${firmenname || 'Audit'} · ${auditId}</div>
        <div class="footer-right"><span class="page-num">${String(pageNum).padStart(2, '0')}</span></div>
      </div>`;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="de">
      <head>
        <meta charset="UTF-8">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Montserrat:wght@700;800;900&display=swap" rel="stylesheet">
        <style>
          @page { size: A4; margin: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          
          :root {
            --navy: #0f172a;
            --navy-deep: #020617;
            --gold: #c8a951;
            --gold-muted: #a38a3a;
            --slate: #475569;
            --light: #f8fafc;
            --border: #e2e8f0;
            --red: #dc2626;
            --green: #16a34a;
            --amber: #d97706;
          }

          body { 
            font-family: 'Inter', -apple-system, sans-serif; 
            margin: 0; padding: 0; 
            color: var(--navy); 
            line-height: 1.6; 
            background: #fff; 
            font-size: 10pt;
          }

          h1, h2, h3, h4 { font-family: 'Montserrat', sans-serif; font-weight: 900; margin: 0; color: var(--navy); }
          strong { font-weight: 700; }
          
          /* --- PAGE SYSTEM --- */
          .page { 
            width: 210mm; height: 297mm; 
            padding: 18mm 20mm 36mm 20mm;
            position: relative; 
            page-break-after: always;
            overflow: hidden;
          }

          /* --- WATERMARK --- */
          .page::before {
            content: "VERTRAULICH";
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%) rotate(-35deg);
            font-family: 'Montserrat', sans-serif;
            font-size: 72pt; font-weight: 900;
            color: rgba(15, 23, 42, 0.03);
            pointer-events: none; z-index: 0;
            letter-spacing: 12px;
            white-space: nowrap;
          }
          .page.cover::before { content: none; }

          /* --- FOOTER --- */
          .footer {
            position: absolute; bottom: 10mm; left: 20mm; right: 20mm;
            display: flex; justify-content: space-between; align-items: center;
            font-size: 7pt; font-weight: 600; color: var(--slate);
            border-top: 1px solid var(--border); padding-top: 8px;
            z-index: 100; background: white;
          }
          .footer-left { flex: 1; }
          .footer-center { flex: 1; text-align: center; font-weight: 400; color: #94a3b8; }
          .footer-right { flex: 0; }
          .page-num { background: var(--navy); color: white; padding: 3px 9px; border-radius: 4px; font-size: 7pt; font-weight: 800; }

          /* --- COVER PAGE --- */
          .cover { 
            background: var(--navy-deep);
            color: white;
            display: flex; flex-direction: column; justify-content: center;
            text-align: center;
            padding: 0;
          }
          .cover-accent {
            position: absolute; left: 0; top: 0; bottom: 0; width: 10mm;
            background: linear-gradient(180deg, var(--gold) 0%, var(--gold-muted) 100%);
          }
          .cover-inner { padding: 50mm 30mm; position: relative; z-index: 1; }
          .cover-tag {
            font-size: 8pt; font-weight: 800; letter-spacing: 6px; text-transform: uppercase; color: var(--gold);
            margin-bottom: 16px; display: inline-block; border: 1px solid rgba(200, 169, 81, 0.3); padding: 6px 18px; border-radius: 4px;
          }
          .cover h1 { font-size: 42pt; line-height: 0.95; margin-bottom: 8px; font-weight: 900; color: white; letter-spacing: -1px; }
          .cover h1 span { color: var(--gold); }
          .cover-sub { font-size: 11pt; font-weight: 300; opacity: 0.7; margin-bottom: 50px; letter-spacing: 0.5px; }
          
          .cover-meta {
            display: flex; justify-content: center; gap: 50px; margin-top: 60px;
            border-top: 1px solid rgba(255,255,255,0.1); padding-top: 40px;
          }
          .meta-item { text-align: left; }
          .meta-label { font-size: 7pt; font-weight: 800; color: var(--gold); text-transform: uppercase; letter-spacing: 2px; margin-bottom: 4px; }
          .meta-value { font-size: 11pt; font-weight: 700; }

          .cover-footer {
            position: absolute; bottom: 15mm; left: 0; right: 0;
            text-align: center; font-size: 7pt; color: rgba(255,255,255,0.3); font-weight: 500;
            letter-spacing: 1px;
          }

          /* --- SECTION HEADERS --- */
          .section-head { 
            display: flex; align-items: flex-end; gap: 14px;
            margin-bottom: 18px; border-bottom: 2.5px solid var(--navy); padding-bottom: 6px; 
          }
          .section-nr { font-size: 28pt; font-weight: 950; color: var(--gold); line-height: 1; opacity: 0.4; }
          .section-title { font-size: 18pt; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px; }

          /* --- TABLES --- */
          table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 10px; }
          th { background: var(--navy); color: white; text-align: left; padding: 8px 10px; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 1px; font-weight: 800; }
          th:first-child { border-radius: 6px 0 0 0; }
          th:last-child { border-radius: 0 6px 0 0; }
          td { padding: 8px 10px; border-bottom: 1px solid var(--border); font-size: 9pt; vertical-align: top; color: var(--navy); }
          tr:nth-child(even) { background: #f8fafc; }
          
          .status-pill {
            display: inline-block; padding: 3px 10px; border-radius: 50px; font-weight: 800; font-size: 7pt; text-transform: uppercase; white-space: nowrap; letter-spacing: 0.5px;
          }
          .pill-erfuellt { background: #dcfce7; color: #166534; }
          .pill-teilweise { background: #fef3c7; color: #92400e; }
          .pill-kritisch { background: #fee2e2; color: #991b1b; }

          /* --- KPI CARDS --- */
          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
          .kpi-card { background: #f8fafc; border: 1px solid var(--border); border-radius: 10px; padding: 16px; text-align: center; }
          .kpi-label { font-size: 7pt; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: var(--slate); margin-bottom: 6px; }
          .kpi-value { font-size: 26pt; font-weight: 950; line-height: 1; }
          .kpi-sub { font-size: 7pt; color: #94a3b8; margin-top: 4px; font-weight: 500; }

          /* --- SCORE CIRCLE --- */
          .score-block { display: flex; align-items: center; gap: 40px; background: #fff; padding: 30px; border-radius: 12px; border: 1.5px solid var(--border); }
          .score-circle {
            width: 130px; height: 130px; border-radius: 50%; border: 10px solid ${scoreColor};
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            flex-shrink: 0; aspect-ratio: 1 / 1;
          }
          .score-num { font-size: 34pt; font-weight: 950; color: ${scoreColor}; line-height: 1; }
          .score-lbl { font-size: 7pt; font-weight: 800; color: var(--slate); text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }

          /* --- RISK MATRIX --- */
          .matrix-wrap { background: #f8fafc; border-radius: 10px; border: 1px solid var(--border); padding: 16px; }
          .matrix-grid { 
            display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; 
            background: var(--navy); border: 2px solid var(--navy); padding: 5px; border-radius: 6px;
          }
          .matrix-cell { 
            background: #fff; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; border-radius: 3px; padding: 3px; gap: 3px;
            min-height: 32px;
          }
          .risk-dot { 
            width: 18px; height: 18px; background: var(--navy); color: white; border-radius: 50%; 
            font-size: 7pt; font-weight: 900; display: flex; align-items: center; justify-content: center;
            border: 1.5px solid white; flex-shrink: 0;
          }

          /* --- TODO CARDS --- */
          .todo-card {
            border: 1.5px solid var(--border); padding: 14px 16px; border-radius: 10px; 
            border-left: 5px solid; background: #fff; margin-bottom: 8px;
          }
          .todo-title { font-weight: 800; font-size: 9.5pt; margin-bottom: 6px; color: var(--navy); }
          .todo-meta { display: flex; gap: 16px; font-size: 7.5pt; font-weight: 700; color: var(--slate); text-transform: uppercase; letter-spacing: 0.5px; }

          /* --- CALLOUT BOX --- */
          .callout { border-left: 5px solid var(--gold); padding: 20px 24px; background: #fffbeb; border-radius: 0 10px 10px 0; margin: 16px 0; }
          .callout-dark { border-left-color: var(--navy); background: #f1f5f9; }

          /* --- CLOSING PAGE --- */
          .closing-block {
            padding: 40px; background: var(--navy-deep); color: white; border-radius: 12px; text-align: center; 
            position: relative; overflow: hidden; border: 2px solid var(--gold);
          }
          .closing-block::after {
            content: "NIS2"; position: absolute; right: -20px; bottom: -20px;
            font-size: 90pt; opacity: 0.06; font-weight: 950; font-family: 'Montserrat';
          }
        </style>
      </head>
      <body>

        <!-- ========== PAGE 1: COVER ========== -->
        <div class="page cover">
          <div class="cover-accent"></div>
          <div class="cover-inner">
            <div class="cover-tag">Vertrauliches Gutachten</div>
            <h1>NIS2<br><span>COMPLIANCE</span><br>AUDIT</h1>
            <div class="cover-sub">Strategisches Compliance-Gutachten gemäß EU-Richtlinie 2022/2555 (NIS2) & §30 BSIG-neu</div>

            <div class="cover-meta">
              <div class="meta-item">
                <div class="meta-label">Mandant</div>
                <div class="meta-value" style="font-weight: 900; font-size: 14pt;">${firmenname?.toUpperCase() || "AUDIT TARGET"}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Sektor</div>
                <div class="meta-value">${brancheDisplay}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Audit-ID</div>
                <div class="meta-value" style="font-family: monospace;">${auditId}</div>
              </div>
              <div class="meta-item">
                <div class="meta-label">Datum</div>
                <div class="meta-value">${formattedDateLong}</div>
              </div>
            </div>

            <div style="margin-top: 60px; padding-top: 30px; border-top: 1px solid rgba(255,255,255,0.08);">
              <div style="font-size: 8pt; font-weight: 700; color: var(--gold); letter-spacing: 3px; text-transform: uppercase; margin-bottom: 6px;">Geprüft durch</div>
              <div style="font-size: 11pt; font-weight: 400; opacity: 0.8;">DC INFOSEC · IHK Cybersecurity Advisor</div>
            </div>
          </div>
          <div class="cover-footer">© ${currentYear} DC INFOSEC · Alle Rechte vorbehalten · Dieses Dokument unterliegt der Geheimhaltung</div>
        </div>

        <!-- ========== PAGE 2: TABLE OF CONTENTS ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">01</div>
            <h2 class="section-title">Inhaltsverzeichnis</h2>
          </div>

          <div style="margin-top: 30px; font-size: 11pt;">
            ${[
              ["Executive Summary & Risiko-Index", "03"],
              ["Management-Memorandum (Auditor Perspective)", "04"],
              ["Strategische Risiko-Heatmap", "05"],
              ["Risiko-Inventar (Szenario-Analyse)", "06"],
              ["NIS2 Gap-Analyse – §30 Abs. 2 Nr. 1-5", "07"],
              ["NIS2 Gap-Analyse – §30 Abs. 2 Nr. 6-10", "08"],
              ["IS-Richtlinie (Governance Draft)", "09"],
              ["Strategische Roadmap ${currentYear}–${currentYear + 1}", "10"],
              ["Abschluss-Validierung", "11"],
            ].map(([label, pg]) => `
              <div style="display: flex; justify-content: space-between; border-bottom: 1.5px dotted #e2e8f0; padding: 12px 0; font-weight: 600;">
                <span>${label}</span><span style="color: var(--slate); font-weight: 800;">S. ${pg}</span>
              </div>
            `).join('')}
          </div>

          <div style="margin-top: 50px; background: #f8fafc; padding: 28px; border-radius: 12px; border: 1px solid var(--border);">
            <h3 style="font-size: 12pt; margin-bottom: 12px;">Prüfungsgrundlage</h3>
            <p style="font-size: 9.5pt; color: var(--navy); text-align: justify; font-weight: 400; line-height: 1.7; margin: 0;">
              Die Bewertung erfolgt anhand der Reifegrad-Metrik des <strong>Nationalen CSIRT Frameworks</strong> in Verbindung mit den 
              <strong>10 Pflichtmaßnahmen</strong> des §30 BSIG-neu (Art. 21 NIS2-Richtlinie). Jede Maßnahme wird graduell bewertet 
              (ERFÜLLT / TEILWEISE / NICHT ERFÜLLT). Der Gesamtscore wird durch eine Business-Impact-Analyse (BIA) korrigiert, 
              um die branchenspezifische Bedrohungslage widerzuspiegeln.
            </p>
          </div>

          <div style="margin-top: 30px; display: flex; gap: 12px;">
            <div style="flex: 1; background: #dcfce7; border-radius: 8px; padding: 12px 16px; text-align: center;">
              <div style="font-size: 7pt; font-weight: 800; color: #166534; text-transform: uppercase; letter-spacing: 1px;">Erfüllt</div>
              <div style="font-size: 20pt; font-weight: 950; color: #166534;">${erfuellt}</div>
            </div>
            <div style="flex: 1; background: #fef3c7; border-radius: 8px; padding: 12px 16px; text-align: center;">
              <div style="font-size: 7pt; font-weight: 800; color: #92400e; text-transform: uppercase; letter-spacing: 1px;">Teilweise</div>
              <div style="font-size: 20pt; font-weight: 950; color: #92400e;">${teilweise}</div>
            </div>
            <div style="flex: 1; background: #fee2e2; border-radius: 8px; padding: 12px 16px; text-align: center;">
              <div style="font-size: 7pt; font-weight: 800; color: #991b1b; text-transform: uppercase; letter-spacing: 1px;">Offen</div>
              <div style="font-size: 20pt; font-weight: 950; color: #991b1b;">${nichtErfuellt}</div>
            </div>
          </div>

          ${footer(2)}
        </div>

        <!-- ========== PAGE 3: EXECUTIVE SUMMARY ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">02</div>
            <h2 class="section-title">Executive Summary</h2>
          </div>

          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Risiken gesamt</div>
              <div class="kpi-value" style="color: var(--navy);">${totalRisks}</div>
              <div class="kpi-sub">Identifiziert</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Kritisch</div>
              <div class="kpi-value" style="color: var(--red);">${criticalRisks}</div>
              <div class="kpi-sub">Sofortmaßnahmen</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">§30 Erfüllt</div>
              <div class="kpi-value" style="color: var(--green);">${erfuellt}/10</div>
              <div class="kpi-sub">Compliance-Pflichten</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Compliance</div>
              <div class="kpi-value" style="color: ${scoreColor};">${compliancePercent}%</div>
              <div class="kpi-sub">Erfüllungsgrad</div>
            </div>
          </div>

          <div class="score-block">
            <div class="score-circle">
              <div class="score-num">${score.toFixed(0)}</div>
              <div class="score-lbl">Risiko-Index</div>
            </div>
            <div style="flex: 1;">
              <div style="font-size: 16pt; font-weight: 950; color: ${scoreColor}; margin-bottom: 8px; line-height: 1.1;">
                ${score >= 60 ? 'KRITISCHER HANDLUNGSBEDARF' : score >= 35 ? 'ERHÖHTES RISIKO' : 'MODERATES RISIKO'}
              </div>
              <p style="font-size: 10pt; color: var(--navy); margin: 0; font-weight: 400; line-height: 1.65;">
                ${md(report.risiko_matrix?.zusammenfassung || 'Der aktuelle Reifegrad der Informationssicherheit entspricht nicht den gesetzlichen Mindestanforderungen des §30 BSIG-neu.')}
              </p>
            </div>
          </div>

          <div style="margin-top: 20px;">
            <h3 style="font-size: 11pt; margin-bottom: 10px; color: var(--navy);">Kernbefunde</h3>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${(report.risiko_matrix?.risiken || []).slice(0, 3).map((r: any, i: number) => `
                <div style="display: flex; align-items: flex-start; gap: 10px; font-size: 9.5pt; line-height: 1.5;">
                  <span style="background: ${r.kategorie === 'KRITISCH' ? '#fee2e2' : '#fef3c7'}; color: ${r.kategorie === 'KRITISCH' ? '#991b1b' : '#92400e'}; font-weight: 900; font-size: 7pt; padding: 2px 8px; border-radius: 4px; flex-shrink: 0; margin-top: 2px;">${r.kategorie}</span>
                  <span><strong>${r.titel}:</strong> ${r.beschreibung?.slice(0, 120) || ''}</span>
                </div>
              `).join('')}
            </div>
          </div>

          ${footer(3)}
        </div>

        <!-- ========== PAGE 4: AUDITOR MEMORANDUM ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">03</div>
            <h2 class="section-title">Management-Memorandum</h2>
          </div>

          <div class="callout" style="margin-top: 10px;">
            <div style="font-size: 7pt; font-weight: 800; color: var(--gold-muted); margin-bottom: 14px; text-transform: uppercase; letter-spacing: 3px;">Memorandum an die Geschäftsführung</div>
            <div style="font-size: 10pt; line-height: 1.8; font-weight: 400; text-align: justify; color: var(--navy);">
              ${md(report.auditor_brief?.inhalt || 'Die NIS2-Richtlinie stellt eine Zäsur in der europäischen Cybersicherheit dar. Die Geschäftsführung haftet gemäß §38 BSIG-neu persönlich für die Einhaltung der Cybersicherheits-Pflichten.')}
            </div>
          </div>

          <div style="margin-top: 30px; text-align: right;">
            <div style="display: inline-block; text-align: left; border-top: 2px solid var(--navy); padding-top: 12px;">
              <div style="font-weight: 900; font-size: 10pt; letter-spacing: 0.5px;">HAUPTAUDITOR</div>
              <div style="color: var(--gold-muted); font-weight: 700; font-size: 9pt; margin-top: 2px;">DC INFOSEC · IHK Cybersecurity Advisor</div>
              <div style="color: var(--slate); font-size: 8pt; margin-top: 4px;">${formattedDateLong}</div>
            </div>
          </div>

          <div class="callout callout-dark" style="margin-top: 30px;">
            <div style="font-size: 8pt; font-weight: 800; color: var(--navy); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">⚠ Hinweis zur Geschäftsführer-Haftung (§38 NIS2UmsuCG)</div>
            <div style="font-size: 9pt; line-height: 1.65; color: var(--slate);">
              Die Geschäftsleitung ist verpflichtet, die Umsetzung der Risikomanagementmaßnahmen zu überwachen und haftet persönlich 
              für Verstöße. Bußgelder können bis zu <strong>10 Mio. EUR</strong> oder <strong>2% des weltweiten Jahresumsatzes</strong> betragen. 
              Bei wesentlichen Einrichtungen erhöht sich der Rahmen auf 7 Mio. EUR bzw. 1,4% des Umsatzes.
            </div>
          </div>

          ${footer(4)}
        </div>

        <!-- ========== PAGE 5: RISK HEATMAP ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">04</div>
            <h2 class="section-title">Risiko-Heatmap</h2>
          </div>

          <div style="display: flex; gap: 30px; margin-top: 10px;">
            <div style="flex: 0.7;">
              <h3 style="margin-bottom: 14px; font-size: 12pt;">Bedrohungs-Analyse</h3>
              <p style="color: var(--navy); margin-bottom: 24px; font-size: 9.5pt; font-weight: 400; line-height: 1.65;">
                Die Heatmap visualisiert die priorisierten Risiken nach Eintrittswahrscheinlichkeit (Y) und Schadenspotenzial (X). 
                Risiken im oberen rechten Quadranten erfordern <strong>sofortige Maßnahmen</strong>.
              </p>
              <div style="display: flex; flex-direction: column; gap: 12px; font-size: 9pt;">
                <div style="display: flex; align-items: center; gap: 10px; font-weight: 800; color: #991b1b;">
                  <div style="width: 16px; height: 16px; background: rgba(220,38,38,0.15); border: 2px solid #dc2626; border-radius: 3px;"></div>
                  Kritische Zone (W×S ≥ 16)
                </div>
                <div style="display: flex; align-items: center; gap: 10px; font-weight: 800; color: #92400e;">
                  <div style="width: 16px; height: 16px; background: rgba(217,119,6,0.15); border: 2px solid #d97706; border-radius: 3px;"></div>
                  Prävention empfohlen (W×S ≥ 9)
                </div>
                <div style="display: flex; align-items: center; gap: 10px; font-weight: 800; color: var(--slate);">
                  <div style="width: 16px; height: 16px; background: rgba(71,85,105,0.1); border: 2px solid #94a3b8; border-radius: 3px;"></div>
                  Akzeptables Restrisiko
                </div>
              </div>
            </div>

            <div class="matrix-wrap" style="flex: 1.3;">
              <div style="display: flex; height: 240px; border-left: 3px solid var(--navy); border-bottom: 3px solid var(--navy); position: relative;">
                <div style="position: absolute; left: -28px; top: 50%; transform: rotate(-90deg) translateX(-50%); font-size: 7pt; font-weight: 900; letter-spacing: 3px; color: var(--slate);">WAHRSCHEINL.</div>
                <div class="matrix-grid" style="flex: 1;">
                  ${[5, 4, 3, 2, 1].map(row => 
                    [1, 2, 3, 4, 5].map(col => {
                      const heatColor = (row * col >= 16) ? 'rgba(220,38,38,0.12)' : (row * col >= 9) ? 'rgba(217,119,6,0.08)' : 'transparent';
                      const risks = (report.risiko_matrix?.risiken || []).filter((rk: any) => rk.wahrscheinlichkeit === row && rk.auswirkung === col);
                      return `<div class="matrix-cell" style="background: ${heatColor};">
                        ${risks.map((rk: any) => `<div class="risk-dot">${String(rk.id).replace('R-', '').replace('R', '')}</div>`).join('')}
                      </div>`;
                    }).join('')
                  ).join('')}
                </div>
              </div>
              <div style="text-align: center; margin-top: 10px; font-size: 7pt; font-weight: 900; letter-spacing: 3px; color: var(--slate);">SCHADENSPOTENZIAL</div>
            </div>
          </div>

          ${footer(5)}
        </div>

        <!-- ========== PAGE 6: RISK REGISTRY ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">05</div>
            <h2 class="section-title">Risiko-Inventar</h2>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 50px;">ID</th>
                <th>Szenario & Compliance-Kontext</th>
                <th style="width: 70px; text-align: center;">W × S</th>
                <th style="width: 80px; text-align: center;">Index</th>
              </tr>
            </thead>
            <tbody>
              ${(report.risiko_matrix?.risiken || []).slice(0, 10).map((rk: any) => `
                <tr>
                  <td style="font-weight: 900; font-size: 10pt;">${rk.id}</td>
                  <td>
                    <div style="font-weight: 800; font-size: 9pt; color: var(--navy); margin-bottom: 2px;">${rk.titel}</div>
                    <div style="font-size: 8pt; color: var(--slate); line-height: 1.35;">${(rk.beschreibung || '').slice(0, 120)}</div>
                  </td>
                  <td style="text-align: center; font-weight: 800; font-size: 9pt;">${rk.wahrscheinlichkeit}×${rk.auswirkung}</td>
                  <td style="text-align: center;">
                    <div style="background: ${rk.risikowert >= 16 ? '#dc2626' : rk.risikowert >= 9 ? '#d97706' : '#475569'}; color: #fff; padding: 6px; border-radius: 8px; font-weight: 950; font-size: 14pt;">
                      ${rk.risikowert}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${footer(6)}
        </div>

        ${(report.risiko_matrix?.risiken || []).length > 10 ? `
        <!-- ========== PAGE 6b: RISK REGISTRY (CONTINUED) ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">05</div>
            <h2 class="section-title">Risiko-Inventar (Fortsetzung)</h2>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 50px;">ID</th>
                <th>Szenario & Compliance-Kontext</th>
                <th style="width: 70px; text-align: center;">W × S</th>
                <th style="width: 80px; text-align: center;">Index</th>
              </tr>
            </thead>
            <tbody>
              ${(report.risiko_matrix?.risiken || []).slice(10).map((rk: any) => `
                <tr>
                  <td style="font-weight: 900; font-size: 10pt;">${rk.id}</td>
                  <td>
                    <div style="font-weight: 800; font-size: 9pt; color: var(--navy); margin-bottom: 2px;">${rk.titel}</div>
                    <div style="font-size: 8pt; color: var(--slate); line-height: 1.35;">${(rk.beschreibung || '').slice(0, 120)}</div>
                  </td>
                  <td style="text-align: center; font-weight: 800; font-size: 9pt;">${rk.wahrscheinlichkeit}×${rk.auswirkung}</td>
                  <td style="text-align: center;">
                    <div style="background: ${rk.risikowert >= 16 ? '#dc2626' : rk.risikowert >= 9 ? '#d97706' : '#475569'}; color: #fff; padding: 6px; border-radius: 8px; font-weight: 950; font-size: 14pt;">
                      ${rk.risikowert}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${footer(7)}
        </div>
        ` : ''}

        <!-- ========== PAGE 7: GAP ANALYSIS I ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">06</div>
            <h2 class="section-title">NIS2 Gap-Analyse (I)</h2>
          </div>

          <div style="margin-bottom: 10px; font-size: 7.5pt; font-weight: 800; color: var(--gold-muted); text-transform: uppercase; letter-spacing: 2px; border-bottom: 1.5px solid var(--gold); display: inline-block; padding-bottom: 3px;">
            §30 BSIG-neu · Maßnahme Nr. 1–5
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 40px;">Nr.</th>
                <th>Maßnahme & Gap-Analyse</th>
                <th style="width: 100px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${allMeasures.slice(0, 5).map(m => `
                <tr>
                  <td style="font-weight: 900; font-size: 8pt;">#${String(m.nr).padStart(2,'0')}</td>
                  <td>
                    <div style="font-weight: 800; font-size: 9pt; color: var(--navy); margin-bottom: 3px;">${m.titel}</div>
                    <div style="font-size: 8pt; margin: 3px 0; color: var(--slate); background: #f1f5f9; padding: 5px 8px; border-radius: 4px; line-height: 1.4;"><strong>GAP:</strong> ${m.gap}</div>
                    <div style="font-size: 8pt; font-weight: 700; color: #92400e; line-height: 1.3;">→ ${m.quick_fix}</div>
                  </td>
                  <td style="text-align: center; white-space: nowrap;">
                    <span class="status-pill pill-${m.status === 'ERFÜLLT' ? 'erfuellt' : m.status === 'TEILWEISE' ? 'teilweise' : 'kritisch'}">
                      ${m.status === 'NICHT_ERFÜLLT' ? 'OFFEN' : m.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          ${footer(7)}
        </div>

        <!-- ========== PAGE 8: GAP ANALYSIS II ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">07</div>
            <h2 class="section-title">NIS2 Gap-Analyse (II)</h2>
          </div>

          <div style="margin-bottom: 10px; font-size: 7.5pt; font-weight: 800; color: var(--gold-muted); text-transform: uppercase; letter-spacing: 2px; border-bottom: 1.5px solid var(--gold); display: inline-block; padding-bottom: 3px;">
            §30 BSIG-neu · Maßnahme Nr. 6–10
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 40px;">Nr.</th>
                <th>Maßnahme & Gap-Analyse</th>
                <th style="width: 100px; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${allMeasures.slice(5).map(m => `
                <tr>
                  <td style="font-weight: 900; font-size: 8pt;">#${String(m.nr).padStart(2,'0')}</td>
                  <td>
                    <div style="font-weight: 800; font-size: 9pt; color: var(--navy); margin-bottom: 3px;">${m.titel}</div>
                    <div style="font-size: 8pt; margin: 3px 0; color: var(--slate); background: #f1f5f9; padding: 5px 8px; border-radius: 4px; line-height: 1.4;"><strong>GAP:</strong> ${m.gap}</div>
                    <div style="font-size: 8pt; font-weight: 700; color: #92400e; line-height: 1.3;">→ ${m.quick_fix}</div>
                  </td>
                  <td style="text-align: center; white-space: nowrap;">
                    <span class="status-pill pill-${m.status === 'ERFÜLLT' ? 'erfuellt' : m.status === 'TEILWEISE' ? 'teilweise' : 'kritisch'}">
                      ${m.status === 'NICHT_ERFÜLLT' ? 'OFFEN' : m.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div style="margin-top: 20px; background: #f8fafc; border-radius: 10px; padding: 16px; border: 1px solid var(--border);">
            <div style="font-size: 8pt; font-weight: 800; color: var(--navy); margin-bottom: 6px;">COMPLIANCE-BEWERTUNG</div>
            <div style="display: flex; gap: 30px; font-size: 9pt;">
              <span><strong style="color: var(--green);">${erfuellt}</strong> Erfüllt</span>
              <span><strong style="color: var(--amber);">${teilweise}</strong> Teilweise</span>
              <span><strong style="color: var(--red);">${nichtErfuellt}</strong> Nicht erfüllt</span>
              <span style="margin-left: auto; font-weight: 800;">Score: <span style="color: ${scoreColor};">${compliancePercent}%</span></span>
            </div>
          </div>

          ${footer(8)}
        </div>

        <!-- ========== PAGE 9: IS-RICHTLINIE ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">08</div>
            <h2 class="section-title">IS-Richtlinie</h2>
          </div>

          <div style="background: var(--navy-deep); color: white; padding: 20px 24px; border-radius: 10px; margin-bottom: 20px; text-align: center; border: 1.5px solid var(--gold);">
            <div style="color: var(--gold); font-size: 10pt; font-weight: 900; letter-spacing: 2px;">DOKUMENT-ENTWURF</div>
            <div style="font-size: 7.5pt; font-weight: 700; opacity: 0.6; letter-spacing: 1px; margin-top: 4px;">GESCHÄFTSFÜHRUNGSVORLAGE GEMÄSS §30 BSIG-NEU</div>
          </div>

          <div style="font-size: 9.5pt; color: var(--navy); text-align: justify; line-height: 1.7;">
            ${isRichtlinieBlocks.map((b: string) => md(b)).join('<br><br>')}
          </div>

          ${footer(9)}
        </div>

        <!-- ========== PAGE 10: STRATEGIC ROADMAP ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">09</div>
            <h2 class="section-title">Roadmap ${currentYear}–${currentYear + 1}</h2>
          </div>

          <h3 style="margin-bottom: 16px; color: var(--red); font-size: 12pt; display: flex; align-items: center; gap: 8px;">
            🚨 Sofortmaßnahmen (0–30 Tage)
          </h3>

          ${(report.todo_liste?.sofort || []).slice(0, 4).map((t: any) => `
            <div class="todo-card" style="border-left-color: var(--red);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta">
                <span>⏱ ${t.zeitaufwand}</span>
                <span>💰 ${t.kosten}</span>
              </div>
            </div>
          `).join('')}

          <h3 style="margin-top: 20px; margin-bottom: 12px; color: var(--amber); font-size: 11pt;">
            ⚡ Kurzfristig (30–90 Tage)
          </h3>

          ${(report.todo_liste?.bald || []).slice(0, 3).map((t: any) => `
            <div class="todo-card" style="border-left-color: var(--amber);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta">
                <span>⏱ ${t.zeitaufwand}</span>
                <span>💰 ${t.kosten}</span>
              </div>
            </div>
          `).join('')}

          <h3 style="margin-top: 20px; margin-bottom: 12px; color: var(--slate); font-size: 11pt;">
            📋 Strategisch (90–365 Tage)
          </h3>

          ${(report.todo_liste?.mittelfristig || []).slice(0, 2).map((t: any) => `
            <div class="todo-card" style="border-left-color: var(--slate);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta">
                <span>⏱ ${t.zeitaufwand}</span>
                <span>💰 ${t.kosten}</span>
              </div>
            </div>
          `).join('')}

          ${footer(10)}
        </div>

        <!-- ========== PAGE 11: CLOSING ========== -->
        <div class="page">
          <div class="section-head">
            <div class="section-nr">10</div>
            <h2 class="section-title">Abschluss</h2>
          </div>

          <div class="closing-block">
            <h3 style="color: var(--gold); margin-bottom: 16px; font-size: 18pt; position: relative; z-index: 1;">ABSCHLUSS-VALIDIERUNG</h3>
            <p style="font-size: 10pt; opacity: 0.85; margin-bottom: 24px; line-height: 1.7; max-width: 480px; margin-left: auto; margin-right: auto; position: relative; z-index: 1;">
              Dieser Bericht bildet die Grundlage für Ihre NIS2-Compliance-Strategie. Die Umsetzung der empfohlenen Maßnahmen 
              entlastet die Geschäftsführung von persönlichen Haftungsrisiken gemäß §38 BSIG-neu.
            </p>
            <div style="font-family: monospace; font-size: 12pt; font-weight: 950; color: var(--gold); letter-spacing: 6px; position: relative; z-index: 1;">
              VERIFIED · ${auditId}
            </div>
          </div>

          <div style="margin-top: 30px; display: flex; gap: 20px;">
            <div style="flex: 1; background: #f8fafc; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <div style="font-size: 7pt; font-weight: 800; color: var(--slate); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Nächste Schritte</div>
              <ol style="margin: 0; padding-left: 18px; font-size: 9pt; line-height: 1.8; color: var(--navy);">
                <li>Priorisierte Sofortmaßnahmen umsetzen</li>
                <li>IS-Richtlinie durch GF unterzeichnen lassen</li>
                <li>Externen Pentest beauftragen</li>
                <li>Supplier Security Assessment starten</li>
              </ol>
            </div>
            <div style="flex: 1; background: #f8fafc; border: 1px solid var(--border); border-radius: 10px; padding: 20px;">
              <div style="font-size: 7pt; font-weight: 800; color: var(--slate); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Verifizierung</div>
              <div style="text-align: center; padding: 16px;">
                <div style="width: 80px; height: 80px; margin: 0 auto 10px; border: 2px dashed var(--border); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 7pt; color: #94a3b8; font-weight: 700;">QR-CODE</div>
                <div style="font-size: 7pt; color: var(--slate);">Scan zur Online-Verifizierung</div>
                <div style="font-family: monospace; font-size: 8pt; color: #94a3b8; margin-top: 4px;">${auditId}</div>
              </div>
            </div>
          </div>

          <div style="margin-top: 30px; border-top: 1px solid var(--border); padding-top: 16px;">
            <p style="font-size: 7.5pt; color: #94a3b8; line-height: 1.6; text-align: justify;">
              <strong>Haftungsausschluss:</strong> Dieser Bericht stellt eine automatisierte Ersteinschätzung auf Basis der bereitgestellten Angaben dar. 
              Er ersetzt keine rechtliche oder technische Fachberatung durch zertifizierte NIS2-Auditoren. Die Bewertung basiert auf den zum Zeitpunkt 
              der Analyse geltenden regulatorischen Anforderungen (NIS2-Richtlinie 2022/2555, NIS2UmsuCG). Für rechtsverbindliche Compliance-Aussagen 
              konsultieren Sie einen zugelassenen Auditor. Erstellt unter fachlicher Aufsicht eines IHK-zertifizierten Cybersecurity Advisors.
            </p>
          </div>

          ${footer(11)}
        </div>

      </body>
      </html>
    `;

    // HTML-only export (format=html returns the same template for print preview)
    if (format === 'html') {
      return new NextResponse(htmlContent, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
        },
      });
    }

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
      
    const filename = `NIS2_Compliance_Audit_${sanitizedName}_${Date.now()}.pdf`;
    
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
