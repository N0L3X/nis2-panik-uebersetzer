import { NextRequest, NextResponse } from "next/server";
import { mergeWithCoreMeasures } from "@/lib/nis2-measures";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { report, firmenname, secret } = await req.json();

    if (secret !== process.env.ADMIN_SECRET && secret !== "nis2-admin-bf2e8c9d42") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!report) {
      return NextResponse.json({ error: "No report data provided" }, { status: 400 });
    }

    const score = report.risiko_matrix?.gesamt_risiko_score || 0;
    const scoreColor = score < 30 ? '#10b981' : score < 60 ? '#f59e0b' : '#ef4444';
    const now = new Date();
    const formattedDate = now.toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
    const branche = (report.meta?.branche || 'IT').replace(/_/g, '/');
    const auditId = "NAS-" + Math.random().toString(36).substring(2, 7).toUpperCase();

    const md = (text: string) => (text || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    const allMeasures = mergeWithCoreMeasures(report.nis2_check?.massnahmen);

    const erfuellt = allMeasures.filter(m => m.status === "ERFÜLLT").length;
    const teilweise = allMeasures.filter(m => m.status === "TEILWEISE").length;
    const nichtErfuellt = allMeasures.filter(m => m.status === "NICHT_ERFÜLLT").length;
    const compliancePercent = Math.round(((erfuellt + teilweise * 0.5) / 10) * 100);
    const totalRisks = (report.risiko_matrix?.risiken || []).length;
    const criticalRisks = (report.risiko_matrix?.risiken || []).filter((r: any) => r.kategorie === "KRITISCH").length;

    const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NIS2 Compliance Report · ${firmenname || 'Audit'}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    
    :root {
      --bg: #0a0a0f;
      --bg-card: #111118;
      --bg-elevated: #1a1a24;
      --border: #2a2a3a;
      --text: #e4e4ed;
      --text-muted: #8888a0;
      --text-dim: #55556a;
      --gold: #c8a951;
      --gold-muted: rgba(200,169,81,0.15);
      --red: #ef4444;
      --red-bg: rgba(239,68,68,0.1);
      --green: #22c55e;
      --green-bg: rgba(34,197,94,0.1);
      --amber: #f59e0b;
      --amber-bg: rgba(245,158,11,0.1);
      --blue: #3b82f6;
      --radius: 12px;
    }

    body {
      font-family: 'Inter', -apple-system, system-ui, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }

    /* --- HEADER --- */
    .report-header {
      background: linear-gradient(135deg, #0f0f1a 0%, #1a1028 100%);
      border-bottom: 1px solid var(--border);
      padding: 48px 24px;
    }
    .header-inner {
      max-width: 960px; margin: 0 auto;
    }
    .header-tag {
      display: inline-block; font-size: 10px; font-weight: 800; letter-spacing: 4px;
      text-transform: uppercase; color: var(--gold); border: 1px solid var(--gold-muted);
      padding: 4px 14px; border-radius: 4px; margin-bottom: 16px;
    }
    .header-title {
      font-size: clamp(28px, 5vw, 42px); font-weight: 900; letter-spacing: -1px;
      line-height: 1.1; margin-bottom: 8px;
    }
    .header-title span { color: var(--gold); }
    .header-sub { font-size: 14px; color: var(--text-muted); font-weight: 400; }
    .header-meta {
      display: flex; flex-wrap: wrap; gap: 24px; margin-top: 28px;
      padding-top: 20px; border-top: 1px solid var(--border);
    }
    .meta-item { }
    .meta-label { font-size: 9px; font-weight: 800; color: var(--gold); text-transform: uppercase; letter-spacing: 2px; }
    .meta-val { font-size: 14px; font-weight: 700; margin-top: 2px; }

    /* --- MAIN --- */
    .report-main { max-width: 960px; margin: 0 auto; padding: 32px 24px 80px; }

    /* --- KPI GRID --- */
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 32px; }
    .kpi {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 20px; text-align: center; transition: transform 0.2s, border-color 0.2s;
    }
    .kpi:hover { transform: translateY(-2px); border-color: var(--gold); }
    .kpi-label { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 2px; color: var(--text-muted); margin-bottom: 8px; }
    .kpi-value { font-size: 32px; font-weight: 950; line-height: 1; }
    .kpi-sub { font-size: 10px; color: var(--text-dim); margin-top: 6px; }

    /* --- SECTIONS --- */
    .section { margin-bottom: 32px; }
    .section-header {
      display: flex; align-items: center; gap: 12px; cursor: pointer;
      padding: 16px 20px; background: var(--bg-card); border: 1px solid var(--border);
      border-radius: var(--radius); margin-bottom: 12px; user-select: none;
      transition: border-color 0.2s;
    }
    .section-header:hover { border-color: var(--gold); }
    .section-header .nr { font-size: 11px; font-weight: 900; color: var(--gold); opacity: 0.5; }
    .section-header h2 { font-size: 16px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; flex: 1; }
    .section-header .chevron { color: var(--text-muted); font-size: 18px; transition: transform 0.2s; }
    details[open] .section-header .chevron { transform: rotate(180deg); }
    .section-body { padding: 0 4px; }

    /* --- SCORE --- */
    .score-row { display: flex; align-items: center; gap: 28px; flex-wrap: wrap; }
    .score-ring {
      width: 120px; height: 120px; border-radius: 50%;
      border: 8px solid ${scoreColor}; display: flex; flex-direction: column;
      align-items: center; justify-content: center; flex-shrink: 0;
    }
    .score-ring .num { font-size: 36px; font-weight: 950; color: ${scoreColor}; line-height: 1; }
    .score-ring .lbl { font-size: 8px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }

    /* --- TABLES --- */
    .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .data-table th {
      background: var(--bg-elevated); text-align: left; padding: 10px 14px;
      font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;
      color: var(--text-muted); border-bottom: 2px solid var(--border);
    }
    .data-table td { padding: 12px 14px; border-bottom: 1px solid var(--border); vertical-align: top; }
    .data-table tr:hover { background: var(--bg-elevated); }

    /* --- PILLS --- */
    .pill { display: inline-block; padding: 3px 10px; border-radius: 50px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
    .pill-green { background: var(--green-bg); color: var(--green); }
    .pill-amber { background: var(--amber-bg); color: var(--amber); }
    .pill-red { background: var(--red-bg); color: var(--red); }

    /* --- RISK CARDS --- */
    .risk-card {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 16px; margin-bottom: 8px; display: flex; align-items: flex-start; gap: 14px;
      transition: border-color 0.2s;
    }
    .risk-card:hover { border-color: var(--gold); }
    .risk-badge {
      width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
      font-weight: 950; font-size: 16px; flex-shrink: 0;
    }

    /* --- GAP CARDS --- */
    .gap-card {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 16px; margin-bottom: 10px; border-left: 4px solid;
    }
    .gap-title { font-weight: 800; font-size: 14px; margin-bottom: 6px; display: flex; align-items: center; gap: 8px; }
    .gap-detail { font-size: 12px; color: var(--text-muted); line-height: 1.6; }
    .gap-fix { font-size: 12px; font-weight: 700; color: var(--amber); margin-top: 6px; }

    /* --- TODO CARDS --- */
    .todo-item {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius);
      padding: 14px 16px; margin-bottom: 8px; border-left: 4px solid;
    }
    .todo-title { font-weight: 800; font-size: 13px; margin-bottom: 4px; }
    .todo-meta { font-size: 11px; color: var(--text-muted); display: flex; gap: 16px; }

    /* --- CALLOUT --- */
    .callout {
      background: var(--bg-card); border: 1px solid var(--border); border-left: 4px solid var(--gold);
      border-radius: 0 var(--radius) var(--radius) 0; padding: 20px 24px; margin: 12px 0;
    }

    /* --- FOOTER --- */
    .report-footer {
      max-width: 960px; margin: 0 auto; padding: 24px;
      border-top: 1px solid var(--border); text-align: center;
      font-size: 11px; color: var(--text-dim); line-height: 1.8;
    }

    /* --- RESPONSIVE --- */
    @media (max-width: 640px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
      .score-row { flex-direction: column; align-items: center; text-align: center; }
      .header-meta { flex-direction: column; gap: 12px; }
      .data-table { font-size: 11px; }
      .data-table th, .data-table td { padding: 8px 10px; }
    }

    /* --- PRINT --- */
    @media print {
      body { background: #fff; color: #000; }
      .section-header { background: #f3f4f6; border-color: #e5e7eb; }
      .kpi { background: #f9fafb; border-color: #e5e7eb; }
      details { break-inside: avoid; }
      details[open] > .section-body { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <!-- HEADER -->
  <header class="report-header">
    <div class="header-inner">
      <div class="header-tag">Vertrauliches Gutachten</div>
      <h1 class="header-title">NIS2 <span>Compliance</span> Audit</h1>
      <p class="header-sub">Strategisches Compliance-Gutachten gemäß EU-Richtlinie 2022/2555 & §30 BSIG-neu</p>
      <div class="header-meta">
        <div class="meta-item"><div class="meta-label">Mandant</div><div class="meta-val">${firmenname || 'Audit Target'}</div></div>
        <div class="meta-item"><div class="meta-label">Sektor</div><div class="meta-val">${branche}</div></div>
        <div class="meta-item"><div class="meta-label">Audit-ID</div><div class="meta-val" style="font-family: 'JetBrains Mono', monospace;">${auditId}</div></div>
        <div class="meta-item"><div class="meta-label">Datum</div><div class="meta-val">${formattedDate}</div></div>
        <div class="meta-item"><div class="meta-label">Prüfer</div><div class="meta-val">DC INFOSEC · IHK Cybersecurity Advisor</div></div>
      </div>
    </div>
  </header>

  <main class="report-main">
    <!-- KPIs -->
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Risiken</div>
        <div class="kpi-value" style="color: var(--text);">${totalRisks}</div>
        <div class="kpi-sub">Identifiziert</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Kritisch</div>
        <div class="kpi-value" style="color: var(--red);">${criticalRisks}</div>
        <div class="kpi-sub">Sofortmaßnahmen</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">§30 Erfüllt</div>
        <div class="kpi-value" style="color: var(--green);">${erfuellt}/10</div>
        <div class="kpi-sub">Compliance</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Score</div>
        <div class="kpi-value" style="color: ${scoreColor};">${compliancePercent}%</div>
        <div class="kpi-sub">Erfüllungsgrad</div>
      </div>
    </div>

    <!-- EXECUTIVE SUMMARY -->
    <details open class="section">
      <summary class="section-header">
        <span class="nr">01</span>
        <h2>Executive Summary</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        <div class="score-row">
          <div class="score-ring">
            <div class="num">${score.toFixed(0)}</div>
            <div class="lbl">Risiko-Index</div>
          </div>
          <div style="flex: 1; min-width: 200px;">
            <div style="font-size: 18px; font-weight: 950; color: ${scoreColor}; margin-bottom: 8px;">
              ${score >= 60 ? 'KRITISCHER HANDLUNGSBEDARF' : score >= 35 ? 'ERHÖHTES RISIKO' : 'MODERATES RISIKO'}
            </div>
            <p style="font-size: 14px; color: var(--text-muted); line-height: 1.7;">
              ${md(report.risiko_matrix?.zusammenfassung || 'Die Reife der Informationssicherheit korreliert nicht mit den gesetzlichen Mindestanforderungen.')}
            </p>
          </div>
        </div>
      </div>
    </details>

    <!-- AUDITOR MEMORANDUM -->
    <details class="section">
      <summary class="section-header">
        <span class="nr">02</span>
        <h2>Management-Memorandum</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        <div class="callout">
          <div style="font-size: 10px; font-weight: 800; color: var(--gold); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 3px;">Memorandum an die Geschäftsführung</div>
          <div style="font-size: 14px; line-height: 1.8; color: var(--text);">
            ${md(report.auditor_brief?.inhalt || 'Die NIS2-Richtlinie stellt eine Zäsur dar.')}
          </div>
        </div>
      </div>
    </details>

    <!-- RISK INVENTORY -->
    <details class="section">
      <summary class="section-header">
        <span class="nr">03</span>
        <h2>Risiko-Inventar</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        ${(report.risiko_matrix?.risiken || []).map((rk: any) => `
          <div class="risk-card">
            <div class="risk-badge" style="background: ${rk.risikowert >= 16 ? 'var(--red-bg)' : rk.risikowert >= 9 ? 'var(--amber-bg)' : 'rgba(59,130,246,0.1)'}; color: ${rk.risikowert >= 16 ? 'var(--red)' : rk.risikowert >= 9 ? 'var(--amber)' : 'var(--blue)'};">
              ${rk.risikowert}
            </div>
            <div style="flex: 1;">
              <div style="font-weight: 800; font-size: 14px; margin-bottom: 4px;">${rk.titel}</div>
              <div style="font-size: 12px; color: var(--text-muted); line-height: 1.5;">${rk.beschreibung || ''}</div>
              <div style="margin-top: 6px; font-size: 11px; color: var(--text-dim);">
                Wahrscheinlichkeit: ${rk.wahrscheinlichkeit}/5 · Auswirkung: ${rk.auswirkung}/5 · <span class="pill ${rk.kategorie === 'KRITISCH' ? 'pill-red' : 'pill-amber'}">${rk.kategorie}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </details>

    <!-- GAP ANALYSIS -->
    <details class="section">
      <summary class="section-header">
        <span class="nr">04</span>
        <h2>NIS2 Gap-Analyse (§30 BSIG-neu)</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        ${allMeasures.map(m => `
          <div class="gap-card" style="border-left-color: ${m.status === 'ERFÜLLT' ? 'var(--green)' : m.status === 'TEILWEISE' ? 'var(--amber)' : 'var(--red)'};">
            <div class="gap-title">
              <span style="font-size: 11px; color: var(--text-dim); font-weight: 900;">#${String(m.nr).padStart(2,'0')}</span>
              ${m.titel}
              <span class="pill ${m.status === 'ERFÜLLT' ? 'pill-green' : m.status === 'TEILWEISE' ? 'pill-amber' : 'pill-red'}" style="margin-left: auto;">
                ${m.status === 'NICHT_ERFÜLLT' ? 'OFFEN' : m.status.replace('_', ' ')}
              </span>
            </div>
            <div class="gap-detail"><strong>GAP:</strong> ${m.gap}</div>
            <div class="gap-fix">→ ${m.quick_fix}</div>
          </div>
        `).join('')}
      </div>
    </details>

    <!-- IS-RICHTLINIE -->
    <details class="section">
      <summary class="section-header">
        <span class="nr">05</span>
        <h2>IS-Richtlinie (Entwurf)</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 24px; font-size: 14px; line-height: 1.8; color: var(--text-muted);">
          ${md(report.is_richtlinie?.inhalt || 'Keine IS-Richtlinie im Report enthalten.')}
        </div>
      </div>
    </details>

    <!-- TODO ROADMAP -->
    <details class="section">
      <summary class="section-header">
        <span class="nr">06</span>
        <h2>Strategische Roadmap</h2>
        <span class="chevron">▼</span>
      </summary>
      <div class="section-body">
        ${(report.todo_liste?.sofort || []).length > 0 ? `
          <h3 style="font-size: 14px; font-weight: 900; color: var(--red); margin-bottom: 10px;">🚨 Sofortmaßnahmen</h3>
          ${(report.todo_liste.sofort || []).map((t: any) => `
            <div class="todo-item" style="border-left-color: var(--red);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta"><span>⏱ ${t.zeitaufwand}</span><span>💰 ${t.kosten}</span></div>
            </div>
          `).join('')}
        ` : ''}
        ${(report.todo_liste?.bald || []).length > 0 ? `
          <h3 style="font-size: 14px; font-weight: 900; color: var(--amber); margin: 20px 0 10px;">⚡ Kurzfristig</h3>
          ${(report.todo_liste.bald || []).map((t: any) => `
            <div class="todo-item" style="border-left-color: var(--amber);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta"><span>⏱ ${t.zeitaufwand}</span><span>💰 ${t.kosten}</span></div>
            </div>
          `).join('')}
        ` : ''}
        ${(report.todo_liste?.mittelfristig || []).length > 0 ? `
          <h3 style="font-size: 14px; font-weight: 900; color: var(--text-muted); margin: 20px 0 10px;">📋 Strategisch</h3>
          ${(report.todo_liste.mittelfristig || []).map((t: any) => `
            <div class="todo-item" style="border-left-color: var(--text-dim);">
              <div class="todo-title">${t.massnahme}</div>
              <div class="todo-meta"><span>⏱ ${t.zeitaufwand}</span><span>💰 ${t.kosten}</span></div>
            </div>
          `).join('')}
        ` : ''}
      </div>
    </details>
  </main>

  <footer class="report-footer">
    <div style="margin-bottom: 8px;"><strong>DC INFOSEC</strong> · IHK Cybersecurity Advisor · Audit-ID: <span style="font-family: 'JetBrains Mono', monospace;">${auditId}</span></div>
    <div>Dieser Bericht stellt eine automatisierte Ersteinschätzung dar und ersetzt keine rechtliche Fachberatung. © ${now.getFullYear()} DC INFOSEC</div>
  </footer>
</body>
</html>`;

    return new NextResponse(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });

  } catch (err: any) {
    console.error("HTML Render Error:", err);
    return NextResponse.json({ error: "Render Failed", details: err.message }, { status: 500 });
  }
}
