"use client";

import { ShieldCheck, Award, CheckCircle2, Building2, Calendar, Star } from "lucide-react";
import { GeneratedReport } from "@/lib/types";

interface ComplianceCertificateProps {
  report: GeneratedReport;
  firmenname?: string;
}

export function ComplianceCertificate({ report, firmenname }: ComplianceCertificateProps) {
  const date = new Date(report.meta.generiert_am).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const totalChecks = report.nis2_check.massnahmen.length;
  const fulfilled = report.nis2_check.erfuellt;
  const partial = report.nis2_check.teilweise;
  const scorePercent = totalChecks > 0 ? Math.round(((fulfilled + partial * 0.5) / totalChecks) * 100) : 0;

  const riskLevel =
    report.risiko_matrix.gesamt_risiko_score >= 60 ? "KRITISCH" :
    report.risiko_matrix.gesamt_risiko_score >= 35 ? "ERHÖHT" :
    report.risiko_matrix.gesamt_risiko_score >= 15 ? "MITTEL" : "NIEDRIG";

  const riskColor =
    riskLevel === "KRITISCH" ? "text-red-400" :
    riskLevel === "ERHÖHT" ? "text-orange-400" :
    riskLevel === "MITTEL" ? "text-yellow-400" : "text-green-400";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      {/* Print Button */}
      <div className="flex justify-end no-print">
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity"
        >
          <Award className="h-4 w-4" />
          Zertifikat drucken / speichern
        </button>
      </div>

      {/* Certificate Card */}
      <div
        id="compliance-certificate"
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-0"
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* Top gold accent */}
        <div className="h-2 w-full bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600" />

        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 50%)`,
            backgroundSize: "18px 18px"
          }}
        />

        <div className="relative p-12 md:p-16">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20">
                <ShieldCheck className="h-10 w-10 text-yellow-400" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-[0.3em] text-yellow-400 mb-1">
                  Zertifiziertes Security-Board
                </div>
                <div className="text-2xl font-black text-white uppercase tracking-tight">
                  NIS2-Compliance-Analyse
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground/60 text-sm">
              <Calendar className="h-4 w-4" />
              <span>Ausgestellt am {date}</span>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white/10 mb-12" />

          {/* Main certificate body */}
          <div className="text-center mb-12">
            <p className="text-muted-foreground text-sm uppercase tracking-[0.2em] mb-3">
              Dieses Dokument bestätigt, dass
            </p>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
              {firmenname || "Ihr Unternehmen"}
            </h2>
            <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              am <strong className="text-white">{date}</strong> einer vollständigen NIS2-Compliance-Analyse
              nach <strong className="text-white">Art. 21 NIS2-Richtlinie / §30 BSIG-neu</strong> durch das
              Zertifizierte Security-Board unterzogen wurde.
            </p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { label: "Compliance-Score", value: `${scorePercent}%`, sub: "§30 Erfüllungsgrad", color: "text-primary" },
              { label: "Risiko-Level", value: riskLevel, sub: `Score: ${report.risiko_matrix.gesamt_risiko_score.toFixed(0)}`, color: riskColor },
              { label: "§30-Maßnahmen", value: `${fulfilled}/${totalChecks}`, sub: "Erfüllt", color: "text-green-400" },
              { label: "Sektor", value: report.meta.branche.replace("_", "/").toUpperCase(), sub: report.meta.betroffenheit, color: "text-yellow-400" },
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
                <div className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-bold mb-2">
                  {stat.label}
                </div>
                <div className={`text-2xl font-black ${stat.color} mb-1`}>{stat.value}</div>
                <div className="text-[10px] text-muted-foreground/50">{stat.sub}</div>
              </div>
            ))}
          </div>

          {/* Checklist summary */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-12">
            <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60 mb-4">
              §30 BSIG-neu — Prüfpunkte im Überblick
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {report.nis2_check.massnahmen.map((m) => (
                <div key={m.nr} className="flex items-center gap-3 text-sm">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black flex-shrink-0 ${
                    m.status === "ERFÜLLT" ? "bg-green-500/20 text-green-400" :
                    m.status === "TEILWEISE" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {m.nr}
                  </span>
                  <span className="text-muted-foreground/80 truncate">{m.titel}</span>
                  <span className={`ml-auto text-[9px] font-bold flex-shrink-0 ${
                    m.status === "ERFÜLLT" ? "text-green-400" :
                    m.status === "TEILWEISE" ? "text-yellow-400" :
                    "text-red-400"
                  }`}>
                    {m.status === "ERFÜLLT" ? "✓" : m.status === "TEILWEISE" ? "~" : "✗"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-white/10 mb-10" />

          {/* Footer / Signature */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <Star className="h-6 w-6 text-yellow-400" />
              </div>
              <div>
                <div className="text-white font-bold text-sm">Das Security-Board Auditor-Team</div>
                <div className="text-muted-foreground/60 text-xs">
                  Unter fachlicher Aufsicht IHK-zertifizierter Cybersecurity-Advisors
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-muted-foreground/40 uppercase tracking-widest">Dokumenten-ID</div>
              <div className="font-mono text-xs text-muted-foreground/60 mt-0.5">
                NIS2-{report.meta.branche.toUpperCase()}-{new Date(report.meta.generiert_am).getFullYear()}-
                {Math.random().toString(36).slice(2, 8).toUpperCase()}
              </div>
              <div className="text-[10px] text-muted-foreground/30 mt-2">
                Version {report.meta.tool_version}
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="mt-8 p-4 rounded-xl bg-white/3 border border-white/5">
            <p className="text-[10px] text-muted-foreground/30 leading-relaxed text-center">
              Dieses Dokument ist kein Ersatz für eine formale ISO-27001-Zertifizierung oder BSI-Prüfung.
              Es dokumentiert den Analyse-Stand zum genannten Datum auf Basis der bereitgestellten Antworten.
              {" "}{report.meta.disclaimer}
            </p>
          </div>
        </div>

        {/* Bottom gold accent */}
        <div className="h-1 w-full bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-600" />
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          #compliance-certificate { color-scheme: normal; }
        }
      `}</style>
    </div>
  );
}
