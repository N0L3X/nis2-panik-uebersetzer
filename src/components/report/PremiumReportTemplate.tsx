import React from 'react';
import { GeneratedReport, RiskEntry, TodoEntry, NIS2Check } from '@/lib/types';
import { Shield, AlertTriangle, CheckCircle2, Info, ArrowRight, Activity, Target, Zap } from 'lucide-react';

interface PremiumReportTemplateProps {
  report: GeneratedReport;
  firmenname?: string;
  isSample?: boolean;
}

export const PremiumReportTemplate: React.FC<PremiumReportTemplateProps> = ({ report, firmenname, isSample }) => {
  const score = report.risiko_matrix?.gesamt_risiko_score || 0;
  
  // Color logic for Print
  const getScoreColor = (s: number) => {
    if (s < 30) return '#10b981'; // Green
    if (s < 70) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  return (
    <div className="premium-report-root bg-white text-slate-900 font-sans leading-relaxed">
      {/* 
          CSS FOR PDF RENDERING 
          We use a style tag for absolute control over the print output.
      */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;800&family=Montserrat:wght@700;800&display=swap');
        
        .premium-report-root {
          font-family: 'Inter', sans-serif;
          width: 210mm;
          min-height: 297mm;
          margin: 0 auto;
          color: #0f172a;
        }

        h1, h2, h3 {
          font-family: 'Montserrat', sans-serif;
          color: #0f172a;
          letter-spacing: -0.02em;
        }

        .page-break {
          page-break-after: always;
        }

        .cover-page {
          height: 297mm;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 40px;
          border: 1px solid #e2e8f0;
          position: relative;
          overflow: hidden;
        }

        .gold-accent {
          color: #d4af37;
        }

        .bg-navy {
          background-color: #0f172a;
        }

        .border-gold {
          border-color: #d4af37;
        }

        .risk-grid {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 2px;
          background: #f1f5f9;
          border: 2px solid #0f172a;
        }

        .risk-cell {
          aspect-ratio: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
          font-weight: bold;
        }

        .content-section {
          padding: 40px;
          min-height: 297mm;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }

        th {
          background: #0f172a;
          color: white;
          text-align: left;
          padding: 12px;
          font-size: 11px;
          text-transform: uppercase;
        }

        td {
          padding: 12px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 10px;
          vertical-align: top;
        }

        .summary-card {
          border-left: 4px solid #3b82f6;
          background: #f8fafc;
          padding: 20px;
          margin: 20px 0;
        }

        @media print {
          .premium-report-root {
            width: 100%;
          }
          .no-print {
            display: none;
          }
        }
      `}} />

      {/* --- PAGE 1: COVER --- */}
      <div className="cover-page page-break">
        {/* Top Branding */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-navy flex items-center justify-center rounded">
              <Shield className="text-white w-7 h-7" />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">Zertifiziertes</div>
              <div className="text-lg font-black tracking-tight text-navy">Security-Board</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Prüfnummer</div>
            <div className="text-xs font-mono">NAS-{Math.random().toString(36).substring(7).toUpperCase()}</div>
          </div>
        </div>

        {/* Center Title */}
        <div className="mt-20">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px w-20 bg-gold-accent"></div>
            <div className="text-gold-accent font-bold tracking-[0.2em] text-xs uppercase">Vertrauliches Audit-Dokument</div>
          </div>
          <h1 className="text-6xl font-extrabold leading-tight mb-2">
            NIS2 <span className="text-gold-accent">Deep-Audit</span> & Compliance Bericht
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mt-6">
            Strategische Analyse der Informationssicherheit und regulatorische Einstufung gem. §30 BSIG-neu.
          </p>
        </div>

        {/* Client Metadata Card */}
        <div className="bg-slate-50 border border-slate-200 p-8 rounded-lg flex justify-between items-end">
          <div>
            <div className="text-[10px] font-bold uppercase text-slate-400 mb-2">Prüfobjekt (KMU)</div>
            <h2 className="text-3xl font-black">{firmenname?.toUpperCase() || "UNTERNEHMENSANALYSE"}</h2>
            <div className="flex gap-6 mt-4">
              <div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">Sektor</div>
                <div className="text-sm font-semibold">{report.meta.branche.toUpperCase()}</div>
              </div>
              <div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">Kritikalität</div>
                <div className="text-sm font-semibold tracking-wide flex items-center gap-2">
                  <Activity size={14} className="text-cyan-500" />
                  {report.meta.betroffenheit.toUpperCase()}
                </div>
              </div>
            </div>
          </div>
          <div className="text-right">
             <div className="text-[9px] font-bold text-slate-400 uppercase mb-2">Lead-Auditor</div>
             <div className="text-sm font-black">IHK Zertifizierter Advisor</div>
             <div className="text-[10px] text-slate-500 mt-1">Gültig bis {new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toLocaleDateString('de-DE')}</div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center text-[10px] font-medium text-slate-400">
          <div>© {new Date().getFullYear()} Security-Board Consulting</div>
          <div>Erstellt am {new Date(report.meta.generiert_am).toLocaleDateString('de-DE')}</div>
        </div>
      </div>

      {/* --- PAGE 2: EXECUTIVE SUMMARY --- */}
      <div className="content-section page-break">
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-10">
          <div className="text-xs font-bold tracking-widest text-navy uppercase">I. Management Summary</div>
          <div className="text-[10px] text-slate-400">NIS2 Deep-Audit Report | {firmenname}</div>
        </header>

        <div className="grid grid-cols-12 gap-10">
          {/* Main Assessment */}
          <div className="col-span-8">
            <h2 className="text-3xl font-extrabold mb-6">Status Quo der NIS2-Bereitschaft</h2>
            <div className="prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
              {report.risiko_matrix.zusammenfassung}
            </div>

            <div className="summary-card mt-8">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                <Target size={16} className="text-blue-500" />
                Kernbotschaft der Analyse
              </h3>
              <p className="text-xs italic text-slate-700">
                "{report.auditor_brief.inhalt.substring(0, 400)}..."
              </p>
            </div>
          </div>

          {/* Scoring Sidebar */}
          <div className="col-span-4 bg-slate-50 p-6 rounded-xl border border-slate-200 self-start">
            <div className="text-center">
              <div className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">Risiko-Score</div>
              <div className="relative inline-flex items-center justify-center p-6 bg-white rounded-full border-4 shadow-sm" style={{ borderColor: getScoreColor(score) }}>
                <div className="text-4xl font-black" style={{ color: getScoreColor(score) }}>{score.toFixed(0)}</div>
                <div className="text-xs font-bold text-slate-300 absolute -bottom-2 bg-white px-2">/ 100</div>
              </div>
              <div className="mt-6">
                <div className="text-[10px] font-bold uppercase mb-2">Bewertung</div>
                <div className="text-xs font-black px-3 py-1 rounded bg-navy text-white inline-block uppercase tracking-widest">
                  {score > 70 ? 'KRITISCH' : score > 40 ? 'BEDARF' : 'GUT'}
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200">
              <div className="text-[9px] font-bold text-slate-400 uppercase mb-4">NIS2 Meilensteine</div>
              <ul className="space-y-4">
                <li className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold">Erfüllt</span>
                  <span className="h-4 w-12 bg-green-100 text-green-700 flex items-center justify-center rounded font-bold">{report.nis2_check.erfuellt}</span>
                </li>
                <li className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold">Teilweise</span>
                  <span className="h-4 w-12 bg-amber-100 text-amber-700 flex items-center justify-center rounded font-bold">{report.nis2_check.teilweise}</span>
                </li>
                <li className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold">Nicht Erfüllt</span>
                  <span className="h-4 w-12 bg-red-100 text-red-700 flex items-center justify-center rounded font-bold">{report.nis2_check.nicht_erfuellt}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* --- PAGE 3: RISK MATRIX --- */}
      <div className="content-section page-break">
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-10">
          <div className="text-xs font-bold tracking-widest text-navy uppercase">II. Strategische Risikomatrix</div>
          <div className="text-[10px] text-slate-400">NIS2 Deep-Audit Report | {firmenname}</div>
        </header>

        <div className="grid grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-2xl font-extrabold mb-4">Priorisierung der Handlungsfelder</h2>
            <p className="text-xs text-slate-500 mb-6">
              Die folgende Matrix visualisiert die identifizierten Schwachstellen im Verhältnis von Eintrittswahrscheinlichkeit zu Schadensausmaß. Kritische Vektoren (oben rechts) erfordern sofortige Investition.
            </p>
            
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded bg-red-50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="text-red-600 w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold">Kritische Konzentration</div>
                  <div className="text-[10px] text-slate-500">Hohe Gefahr für Geschäftsunterbrechung (Supply-Chain/Ransomware).</div>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded bg-blue-50 flex items-center justify-center shrink-0">
                  <Activity className="text-blue-600 w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold">Resilienzlücken</div>
                  <div className="text-[10px] text-slate-500">Mangelnde Dokumentation führt zu Haftungsrisiken für die GL.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
             {/* Y-Axis Label */}
            <div className="absolute -left-12 top-1/2 -rotate-90 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Wahrscheinlichkeit</div>
            
            <div className="risk-grid">
               {/* 5x5 Matrix Rendering */}
               {[5, 4, 3, 2, 1].map(row => (
                  [1, 2, 3, 4, 5].map(col => {
                    const intensity = (row + col - 2) / 8;
                    const r = Math.round(255 * intensity);
                    const g = Math.round(255 * (1 - intensity));
                    return (
                      <div 
                        key={`${row}-${col}`} 
                        className="risk-cell"
                        style={{ backgroundColor: `rgba(${r}, ${g}, 0, 0.15)` }}
                      >
                         {/* Check if any risks are in this cell */}
                         {report.risiko_matrix.risiken
                           .filter(risk => risk.wahrscheinlichkeit === row && risk.auswirkung === col)
                           .map((risk, idx) => (
                             <div key={idx} className="w-4 h-4 rounded-full bg-navy text-white flex items-center justify-center text-[7px] border border-white shadow-sm -ml-1 first:ml-0">
                               {risk.id.replace('R', '')}
                             </div>
                           ))
                         }
                      </div>
                    );
                  })
               ))}
            </div>
            {/* X-Axis Label */}
            <div className="text-center mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Auswirkung (Schaden)</div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-10 p-6 bg-slate-50 rounded-lg">
           <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Übersicht der Top-Vektoren</h3>
           <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {report.risiko_matrix.risiken.slice(0, 6).map((risk, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-5 h-5 bg-navy text-white text-[8px] flex items-center justify-center rounded font-bold">{risk.id}</span>
                  <span className="text-[10px] font-bold truncate">{risk.titel}</span>
                  <span className="text-[8px] py-0.5 px-2 bg-slate-200 text-slate-600 rounded uppercase font-black tracking-tighter">
                    Score: {risk.risikowert}
                  </span>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* --- PAGE 4: DETAIL FINDINGS --- */}
      <div className="content-section page-break">
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-10">
          <div className="text-xs font-bold tracking-widest text-navy uppercase">III. Detaillierte Compliance-Prüfung</div>
          <div className="text-[10px] text-slate-400">NIS2 Deep-Audit Report | {firmenname}</div>
        </header>

        <table>
          <thead>
            <tr>
              <th className="w-12">Nr.</th>
              <th>Maßnahme / Handlungsfeld</th>
              <th className="w-24">Status</th>
              <th>Gap-Analyse & Quick-Fix</th>
            </tr>
          </thead>
          <tbody>
            {report.nis2_check.massnahmen.map((m, idx) => (
              <tr key={idx}>
                <td><span className="font-bold">{m.nr}</span></td>
                <td>
                  <div className="font-bold text-[11px]">{m.titel}</div>
                </td>
                <td>
                   <div className={`text-[8px] font-bold py-1 px-2 rounded text-center uppercase tracking-tighter leading-none ${
                     m.status === 'ERFÜLLT' ? 'bg-green-100 text-green-700' :
                     m.status === 'TEILWEISE' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                   }`}>
                    {m.status}
                   </div>
                </td>
                <td>
                  <div className="text-slate-500 text-[9px] leading-tight mb-2">
                    <span className="text-navy font-bold uppercase text-[7px] mr-1">Gap:</span> {m.gap || 'Keine signifikante Lücke identifiziert.'}
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap size={10} className="text-gold-accent shrink-0" />
                    <span className="text-[9px] font-bold text-gold-accent">{m.quick_fix || 'Kontinuierliche Verbesserung empfohlen.'}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- PAGE 5: STRATEGIC ROADMAP --- */}
      <div className="content-section">
        <header className="flex justify-between items-center pb-6 border-b border-slate-100 mb-10">
          <div className="text-xs font-bold tracking-widest text-navy uppercase">IV. Strategische Roadmap</div>
          <div className="text-[10px] text-slate-400">NIS2 Deep-Audit Report | {firmenname}</div>
        </header>

        <h2 className="text-3xl font-extrabold mb-8 italic text-navy">Fahrplan zur Compliance-Sicherheit</h2>

        <div className="space-y-8">
           {/* Section: SOFORT */}
           <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="px-3 py-1 bg-red-600 text-white font-black text-[10px] rounded uppercase tracking-widest">Prio 1: Sofort</div>
                <div className="h-px flex-1 bg-slate-200"></div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {report.todo_liste.sofort.map((t, idx) => (
                  <div key={idx} className="border-l-4 border-red-600 pl-4 py-2">
                    <div className="font-bold text-[11px] mb-1">{t.massnahme}</div>
                    <div className="flex gap-4 text-[8px] text-slate-400 font-bold uppercase">
                      <span>Invest: {t.kosten}</span>
                      <span>Zeit: {t.zeitaufwand}</span>
                    </div>
                  </div>
                ))}
              </div>
           </div>

           {/* Section: BALD */}
           <div className="mt-12">
              <div className="flex items-center gap-3 mb-4">
                <div className="px-3 py-1 bg-navy text-white font-black text-[10px] rounded uppercase tracking-widest">Prio 2: Strategisch</div>
                <div className="h-px flex-1 bg-slate-200"></div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                {report.todo_liste.bald.map((t, idx) => (
                  <div key={idx} className="border-l-4 border-navy pl-4 py-2 text-slate-600">
                    <div className="font-bold text-[11px] mb-1">{t.massnahme}</div>
                    <div className="flex gap-4 text-[8px] text-slate-400 font-bold uppercase">
                      <span>Invest: {t.kosten}</span>
                      <span>Zeit: {t.zeitaufwand}</span>
                    </div>
                  </div>
                ))}
              </div>
           </div>
        </div>

        {/* Sign-off */}
        <div className="mt-20 pt-10 border-t-2 border-navy border-double flex justify-between">
           <div className="w-1/2 pr-10">
              <div className="text-[9px] font-bold text-slate-400 uppercase mb-4">Audit-Freigabe</div>
              <div className="prose prose-slate text-[9px] text-slate-500 leading-relaxed italic">
                Die Erstellung dieses Berichts erfolgte unter Einhaltung der Sorgfaltspflichten für NIS2-Anforderungen. Als IHK zertifizierter Cybersecurity Advisor bestätige ich die Korrektheit der methodischen Analyse.
              </div>
           </div>
           <div className="w-1/3">
              <div className="h-12 border-b border-navy relative">
                 {/* Simulated signature font or graphic */}
                 <div className="absolute bottom-2 left-2 italic text-lg font-serif text-slate-400 opacity-60">Security-Board Advisor</div>
              </div>
              <div className="mt-4">
                 <div className="text-[10px] font-black uppercase text-navy">IHK Zertifizierter Advisor</div>
                 <div className="text-[9px] text-slate-400 uppercase tracking-widest leading-none mt-1">Sitz der Commission: Deutschland</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
