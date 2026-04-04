"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { GeneratedReport } from "@/lib/types";
import { 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Briefcase, 
  ChevronLeft, 
  Download,
  Calendar,
  ShieldCheck,
  TrendingUp,
  Clock,
  ExternalLink,
  Zap,
  Award,
  Globe,
  Lock
} from "lucide-react";
import { generateReportPDF, generateReportHTML } from "@/lib/pdf-generator";
import { ComplianceCertificate } from "@/components/compliance-certificate";

import { toast } from "sonner";
import { Session } from "@supabase/supabase-js";
import Image from "next/image";

interface ReportViewProps {
  report: GeneratedReport;
  firmenname?: string;
  session?: Session | null;
  onLogin?: () => void;
  onBack: () => void;
}

type ReportTab = "richtlinie" | "risiken" | "todos" | "nis2check" | "meldepflichten" | "gf_haftung" | "auditor" | "zertifikat";

const TABS: { id: ReportTab; label: string; icon: any }[] = [
  { id: "richtlinie", label: "IS-Richtlinie", icon: <FileText className="h-4 w-4" /> },
  { id: "risiken", label: "Risiko-Matrix", icon: <AlertTriangle className="h-4 w-4" /> },
  { id: "todos", label: "To-Do-Liste", icon: <CheckCircle2 className="h-4 w-4" /> },
  { id: "nis2check", label: "§30-Check", icon: <Search className="h-4 w-4" /> },
  { id: "meldepflichten", label: "§32 Meldepflichten", icon: <Clock className="h-4 w-4" /> },
  { id: "gf_haftung", label: "§38 GF-Haftung", icon: <Briefcase className="h-4 w-4" /> },
  { id: "auditor", label: "Auditor-Brief", icon: <Briefcase className="h-4 w-4" /> },
  { id: "zertifikat", label: "📋 Analyse-Nachweis", icon: <Award className="h-4 w-4 text-yellow-400" /> },
];

export function ReportView({ report, firmenname, session, onLogin, onBack }: ReportViewProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>("richtlinie");

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Premium Header */}
      <div className="relative overflow-hidden bg-mesh border-b border-border/50 py-16 px-4">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 blur-[120px] pointer-events-none" />
        
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-12">
            <div>
              <Button
                variant="ghost"
                onClick={onBack}
                className="text-muted-foreground hover:text-white mb-6 -ml-3 group"
              >
                <ChevronLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                {session ? "Zum Dashboard" : "Neuer Check"}
              </Button>
              <div className="flex items-center gap-3 mb-3">
                <Badge className="badge-success">Audit-Fertig</Badge>
                <span className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Version {report.meta.tool_version}</span>
                <Separator orientation="vertical" className="h-4 bg-border/50" />
                <a 
                  href="https://badges.ihk-kompetenz.plus/assertion/d31c56f7-f129-491f-8996-f224433fe8b9?id=U2FsdGVkX18aN%207%20hgwRtHCHgAGjRdEATcyINjok5blWnjrN5WWRVxSxvxn1Jrk9" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <div className="relative h-5 w-10">
                    <Image 
                      src="/ihk-badge.png" 
                      alt="IHK" 
                      fill 
                      className="object-contain"
                    />
                  </div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-tighter">IHK Cyber Advisor</span>
                </a>
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white">
                {firmenname ? `${firmenname} • Report` : "Compliance Report"}
              </h1>
              <div className="flex items-center gap-4 mt-4 text-muted-foreground text-sm">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {new Date(report.meta.generiert_am).toLocaleDateString("de-DE", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <div className={`flex items-center gap-1.5 ${report.nis2_check.nicht_erfuellt > 0 ? "text-error" : report.nis2_check.teilweise > 0 ? "text-warning" : "text-success"}`}>
                  <ShieldCheck className="h-4 w-4" />
                  {report.nis2_check.nicht_erfuellt > 0 ? "Kritischer Handlungsbedarf (NIS2)" : report.nis2_check.teilweise > 0 ? "Teilweise Handlungsbedarf" : "NIS2-Vorgaben erfüllt"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {!session && (
                <Button 
                  onClick={onLogin}
                  className="h-12 px-6 bg-accent hover:bg-accent/90 text-accent-foreground font-black uppercase tracking-widest text-[10px] animate-pulse"
                >
                  <Lock className="mr-2 h-4 w-4" />
                  Bericht dauerhaft speichern
                </Button>
              )}
              <Button 
                onClick={() => {
                  if (report.meta.tier === 'FREE') {
                    toast.info("Premium-Feature", {
                      description: "Der HTML-Export ist nur in den kostenpflichtigen Paketen verfügbar. Sichern Sie sich jetzt den vollen Zugriff!",
                      action: {
                        label: "Pakete ansehen",
                        onClick: () => {
                          const pricingSection = document.getElementById('pricing');
                          if (pricingSection) pricingSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      }
                    });
                    return;
                  }
                  generateReportHTML(report, firmenname);
                }}
                variant="outline"
                className="h-12 px-6 border-white/10 hover:bg-white/5"
              >
                <Globe className="mr-2 h-4 w-4" />
                HTML Report
              </Button>
              <Button 
                onClick={() => {
                  if (report.meta.tier === 'FREE') {
                    toast.error("Vollständiger Export gesperrt", {
                      description: "Die PDF-Funktion steht exklusiv Einzel-Report & Pro-Nutzern zur Verfügung.",
                      action: {
                        label: "Jetzt freischalten",
                        onClick: () => {
                          const pricingSection = document.getElementById('pricing');
                          if (pricingSection) pricingSection.scrollIntoView({ behavior: 'smooth' });
                        }
                      }
                    });
                    return;
                  }
                  generateReportPDF(report, firmenname);
                }}
                className="neo-btn h-12 px-6"
              >
                <Download className="mr-2 h-4 w-4" />
                PDF Export
              </Button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Risiken", val: report.risiko_matrix.risiken.length, sub: "Gesamt identifiziert", color: "text-white" },
              { label: "Kritisch", val: report.risiko_matrix.risiken.filter(r => r.kategorie === "KRITISCH").length, sub: "Sofortiger Handlungsbedarf", color: "text-accent" },
              { label: "§30 Erfüllt", val: report.nis2_check.erfuellt, sub: "Compliance-Status", color: "text-success" },
              { label: "Score", val: `${report.risiko_matrix.gesamt_risiko_score.toFixed(1)}`, sub: "Vulnerability Index", color: "text-primary" },
            ].map((stat, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl relative overflow-hidden">
                <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60 mb-2">{stat.label}</div>
                <div className={`text-4xl font-black ${stat.color} text-glow`}>{stat.val}</div>
                <div className="text-[10px] text-zinc-400 mt-2">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modern Navigation */}
      <div className="sticky top-0 z-50 glass border-b border-border/50 shadow-2xl">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex overflow-x-auto no-scrollbar gap-2 py-4 items-center h-20">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-xs font-black tracking-widest uppercase whitespace-nowrap transition-all border duration-200 ${
                  activeTab === tab.id
                    ? "bg-primary border-primary text-primary-foreground shadow-[0_0_25px_rgba(59,130,246,0.5)] scale-105"
                    : "text-muted-foreground border-transparent hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className={activeTab === tab.id ? "scale-110" : ""}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Important Warning */}
        <div className="glass p-4 rounded-2xl border-accent/20 mb-10 flex items-start gap-4">
          <div className="bg-accent/20 p-2 rounded-lg text-accent">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="text-sm text-muted-foreground leading-relaxed">
            <span className="text-white font-bold block mb-1">RECHTLICHER HINWEIS</span>
            {report.meta.disclaimer}
          </div>
        </div>

        <div className="animate-slide-up">
          {activeTab === "richtlinie" && <RichtlinieTab richtlinie={report.is_richtlinie} />}
          {activeTab === "risiken" && <RisikoTab matrix={report.risiko_matrix} />}
          {activeTab === "todos" && <TodoTab todos={report.todo_liste} />}
          {activeTab === "nis2check" && <NIS2Tab check={report.nis2_check} />}
          {activeTab === "meldepflichten" && <MeldepflichtenTab />}
          {activeTab === "gf_haftung" && <GFHaftungTab />}
          {activeTab === "auditor" && <AuditorTab brief={report.auditor_brief} />}
          {activeTab === "zertifikat" && <ComplianceCertificate report={report} firmenname={firmenname || "Unternehmen XYZ"} />}
        </div>
      </div>
    </div>
  );
}

// ── Tab Implementation Components ──

function RichtlinieTab({ richtlinie }: { richtlinie: GeneratedReport["is_richtlinie"] }) {
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="border-b border-border/50 p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-primary/20 p-3 rounded-xl border border-primary/30">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-2xl font-black text-white">{richtlinie.titel}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Stamm-Dokument für die NIS2-Compliance</p>
            </div>
          </div>
          <Badge className="bg-muted px-4 py-1.5 rounded-lg border-border">v{richtlinie.version}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-8 md:p-12">
        <div className="prose prose-invert max-w-none">
          {richtlinie.inhalt.split("\n").map((line, i) => {
            if (line.startsWith("# ")) return <h1 key={i} className="text-4xl font-black mb-10 border-b border-border pb-4">{line.slice(2)}</h1>;
            if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-bold mt-12 mb-6 text-primary flex items-center gap-2"><div className="w-1.5 h-6 bg-primary rounded-full"/>{line.slice(3)}</h2>;
            if (line.startsWith("- ")) return <li key={i} className="ml-6 text-muted-foreground mb-2 marker:text-primary">{line.slice(2)}</li>;
            if (line.startsWith("---")) return <hr key={i} className="my-12 border-border/50" />;
            if (line.trim() === "") return <div key={i} className="h-4" />;
            return <p key={i} className="text-muted-foreground leading-loose text-lg">{line}</p>;
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function RisikoTab({ matrix }: { matrix: GeneratedReport["risiko_matrix"] }) {
  const getRiskStatus = (val: number) => {
    if (val >= 15) return "badge-error";
    if (val >= 10) return "badge-warning";
    return "badge-success";
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-8 rounded-3xl border-primary/20 flex flex-col md:flex-row gap-8 items-center">
        <div className="bg-primary/10 p-6 rounded-2xl border border-primary/30 text-center min-w-[180px]">
          <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
          <div className="text-4xl font-black text-white">{matrix.gesamt_risiko_score.toFixed(1)}</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">Aggregiertes Risiko</div>
          <div className="text-[9px] text-muted-foreground/60 mt-1">Skala 1.0 - 25.0</div>
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">Risikoanalyse Zusammenfassung</h3>
          <p className="text-muted-foreground leading-relaxed">{matrix.zusammenfassung}</p>
        </div>
      </div>

      {/* Heatmap */}
      <div className="glass-card p-8 rounded-3xl border-border/50">
        <h3 className="text-xl font-bold text-white mb-6">Risiko-Heatmap (Auswirkung vs. Wahrscheinlichkeit)</h3>
        <div className="relative w-full max-w-2xl mx-auto pl-8 pb-8">
          {/* Y-Axis Label */}
          <div className="absolute -left-4 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Auswirkung
          </div>
          {/* X-Axis Label */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Wahrscheinlichkeit
          </div>
          
          <div className="grid grid-cols-5 grid-rows-5 gap-1 aspect-square">
            {[5, 4, 3, 2, 1].map((y) => (
              [1, 2, 3, 4, 5].map((x) => {
                const risks = matrix.risiken.filter(r => r.auswirkung === y && r.wahrscheinlichkeit === x);
                // Color logic based on multiple (X*Y)
                const val = x * y;
                let bgClass = "bg-success/20 hover:bg-success/30 border-success/30";
                if (val >= 15) bgClass = "bg-error/30 hover:bg-error/40 border-error/50";
                else if (val >= 10) bgClass = "bg-warning/20 hover:bg-warning/30 border-warning/40";
                else if (val >= 5) bgClass = "bg-primary/20 hover:bg-primary/30 border-primary/30";

                return (
                  <div key={`${x}-${y}`} className={`relative border rounded-lg transition-colors flex flex-wrap items-center justify-center p-1 gap-1 ${bgClass}`}>
                    {risks.map(r => (
                      <span key={r.id} className="text-[8px] font-mono text-white/90 bg-black/40 px-1 py-0.5 rounded leading-none" title={r.titel}>
                        {r.id}
                      </span>
                    ))}
                    {risks.length === 0 && <span className="text-white/10 text-[10px] opacity-0">+</span>}
                  </div>
                );
              })
            ))}
          </div>
          <div className="flex justify-between mt-2 px-2 text-[10px] text-muted-foreground/50 font-mono">
            <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
          </div>
          <div className="absolute left-6 top-0 bottom-8 flex flex-col justify-between py-2 text-[10px] text-muted-foreground/50 font-mono">
            <span>5</span><span>4</span><span>3</span><span>2</span><span>1</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {matrix.risiken.map((risk) => (
          <div key={risk.id} className="glass-card p-6 md:p-8 rounded-3xl group">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <Badge variant="outline" className="font-mono text-[10px] px-2 py-0.5 border-border">{risk.id}</Badge>
                  <span className={getRiskStatus(risk.risikowert)}>{risk.kategorie}</span>
                  <Badge variant="secondary" className="text-[10px] border-border bg-muted/50">§30 REF: {risk.paragraph_30_bezug}</Badge>
                </div>
                <h4 className="text-2xl font-black text-white mb-4 group-hover:text-primary transition-colors">{risk.titel}</h4>
                <p className="text-zinc-100 text-base leading-relaxed mb-6">{risk.beschreibung}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-white/5 border border-border">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60 mb-2 block">Wahrscheinlichkeit</span>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(v => <div key={v} className={`w-2 h-4 rounded-sm ${v <= risk.wahrscheinlichkeit ? (risk.wahrscheinlichkeit >= 4 ? "bg-accent" : "bg-primary") : "bg-border/30"}`} />)}
                      </div>
                      <span className="text-white font-black">{risk.wahrscheinlichkeit}/5</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-border">
                    <span className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60 mb-2 block">Auswirkung</span>
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(v => <div key={v} className={`w-2 h-4 rounded-sm ${v <= risk.auswirkung ? (risk.auswirkung >= 4 ? "bg-accent" : "bg-primary") : "bg-border/30"}`} />)}
                      </div>
                      <span className="text-white font-black">{risk.auswirkung}/5</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full md:w-[320px] p-6 rounded-3xl bg-primary/5 border border-primary/20 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">Maßnahmen</span>
                    <Badge variant="outline" className="text-[9px] uppercase font-bold border-primary/30 text-primary/80">Aufwand: {risk.aufwand}</Badge>
                  </div>
                  <p className="text-sm text-white font-medium leading-relaxed">{risk.massnahme}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-primary/10 flex items-center justify-between text-[10px] font-bold text-primary/60 uppercase">
                  <span>Score: {risk.risikowert}</span>
                  <ExternalLink className="h-3 w-3" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TodoTab({ todos }: { todos: GeneratedReport["todo_liste"] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {[
        { id: "sofort", title: "Prio 1: Sofort", items: todos.sofort, icon: <Zap className="text-accent" />, accent: "border-accent/30" },
        { id: "bald", title: "Prio 2: Bald", items: todos.bald, icon: <Clock className="text-primary" />, accent: "border-primary/30" },
        { id: "mittelfristig", title: "Prio 3: Strategisch", items: todos.mittelfristig, icon: <TrendingUp className="text-muted-foreground" />, accent: "border-border" },
      ].map(sect => (
        <div key={sect.id} className="space-y-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-3 p-2">
            {sect.icon}
            {sect.title}
          </h3>
          <div className="space-y-3">
            {sect.items.map((todo, idx) => (
              <div key={idx} className={`glass-card p-5 rounded-2xl border ${sect.accent} hover:scale-[1.02]`}>
                <p className="text-white text-sm font-bold leading-relaxed mb-4">{todo.massnahme}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-[9px] border-border text-muted-foreground">{todo.zeitaufwand}</Badge>
                  <Badge variant="outline" className="text-[9px] border-border text-muted-foreground">{todo.kosten}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function NIS2Tab({ check }: { check: GeneratedReport["nis2_check"] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Erfüllt", val: check.erfuellt, cls: "badge-success" },
          { label: "Teilweise", val: check.teilweise, cls: "badge-warning" },
          { label: "Kritisch Offen", val: check.nicht_erfuellt, cls: "badge-error" },
        ].map(s => (
          <div key={s.label} className="glass-card p-6 rounded-3xl text-center">
            <div className="text-4xl font-black text-white mb-2">{s.val}</div>
            <div className={s.cls}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {check.massnahmen.map(m => (
          <div key={m.nr} className="glass-card p-6 rounded-3xl border-border/30 flex gap-4">
            <div className="flex-none">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                m.status === "ERFÜLLT" ? "bg-success/20 text-success" : m.status === "TEILWEISE" ? "bg-warning/20 text-warning" : "bg-error/20 text-error"
              }`}>
                {m.nr}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-white font-bold text-sm tracking-tight">{m.titel}</h4>
                <div className="scale-75 origin-right">
                  <span className={m.status === "ERFÜLLT" ? "badge-success" : m.status === "TEILWEISE" ? "badge-warning" : "badge-error"}>{m.status}</span>
                </div>
              </div>
              <p className="text-zinc-100 text-xs font-medium leading-relaxed mb-4">{m.begruendung}</p>
              {m.gap && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-[10px] text-red-300 mb-2 shadow-[0_0_15px_rgba(239,68,68,0.1)]"><span className="font-bold text-red-200">GAP:</span> {m.gap}</div>}
              {m.quick_fix && <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[10px] text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]"><span className="font-bold text-emerald-200">FIX:</span> {m.quick_fix}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuditorTab({ brief }: { brief: GeneratedReport["auditor_brief"] }) {
  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="bg-primary/10 border-b border-primary/20 p-8">
        <div className="flex items-center gap-4">
          <div className="bg-primary/20 p-4 rounded-2xl border border-primary/30">
            <Briefcase className="h-8 w-8 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-black text-white uppercase tracking-tighter">Auditor-Briefing</CardTitle>
            <p className="text-sm text-primary/80 font-medium">Argumentationshilfe & Pitch-Strategie</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-8 md:p-12">
        <div className="prose prose-invert max-w-none prose-lg">
          {brief.inhalt.split("\n").map((line, i) => {
            if (line.startsWith("# ")) return <h1 key={i} className="text-4xl font-black mb-10 text-white">{line.slice(2)}</h1>;
            if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-bold mt-12 mb-6 text-primary flex items-center gap-3"><div className="w-8 h-2 bg-primary/40 rounded-full"/>{line.slice(3)}</h2>;
            if (line.startsWith("**") && line.includes("**")) return <p key={i} className="font-bold text-white text-xl mb-4 pl-4 border-l-4 border-primary/50" dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-black">$1</strong>')}} />;
            if (line.match(/^\d+\./)) return (
              <div key={i} className="bg-white/5 p-8 rounded-3xl mb-6 border border-white/5 hover:border-primary/20 transition-all group">
                <div className="flex gap-4">
                  <span className="text-primary font-black text-2xl opacity-50 group-hover:opacity-100 transition-opacity">{line.match(/^\d+/)?.[0]}.</span>
                  <span className="text-white text-lg font-medium leading-relaxed" dangerouslySetInnerHTML={{__html: line.replace(/^\d+\.\s/, "").replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-black">$1</strong>')}} />
                </div>
              </div>
            );
            if (line.startsWith("- ") || line.startsWith("→ ") || line.startsWith("* ")) return <li key={i} className="ml-8 text-zinc-100 mb-4 list-none flex items-start gap-4"><div className="w-2 h-2 rounded-full bg-primary/60 mt-2.5 flex-shrink-0"/><span className="text-lg leading-relaxed" dangerouslySetInnerHTML={{__html: line.replace(/^[-→*]\s/, "").replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')}} /></li>;
            if (line.startsWith("---")) return <hr key={i} className="my-16 border-border/50" />;
            if (line.trim() === "") return null;
            return <p key={i} className="text-zinc-300 leading-relaxed mb-8 text-lg" dangerouslySetInnerHTML={{__html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')}}></p>;
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function MeldepflichtenTab() {
  return (
    <div className="space-y-6">
      <div className="glass-card p-8 rounded-3xl border-primary/20 flex flex-col md:flex-row gap-8 items-center">
        <div className="bg-primary/10 p-6 rounded-2xl border border-primary/30 text-center min-w-[180px]">
          <Clock className="h-8 w-8 text-primary mx-auto mb-3" />
          <div className="text-3xl font-black text-white">§ 32</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">BSIG</div>
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">3-Stufige Meldepflicht bei Sicherheitsvorfällen</h3>
          <p className="text-muted-foreground leading-relaxed">NIS2 schreibt extrem strenge Meldefristen für erhebliche Sicherheitsvorfälle vor. Ohne etablierten Notfallprozess ist die Einhaltung dieser Fristen unrealistisch und führt oft zu Bußgeldern.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { zeit: "Innerhalb 24 Stunden", art: "Frühwarnung", text: "Kurze Erstmeldung an das BSI: Handelt es sich mutmaßlich um einen rechtswidrigen oder böswilligen Angriff? Gibt es grenzüberschreitende Auswirkungen?", color: "border-error/30 bg-error/5", icon: <AlertTriangle className="text-error" /> },
          { zeit: "Innerhalb 72 Stunden", art: "Meldung / Update", text: "Detaillierter Bericht, der erste Indikatoren zu Kompromittierungen (Indicators of Compromise, IoC) liefert, sowie das Ausmaß der Auswirkungen abschätzt.", color: "border-warning/30 bg-warning/5", icon: <ShieldCheck className="text-warning" /> },
          { zeit: "Spätestens nach 1 Monat", art: "Abschlussbericht", text: "Umfassender Bericht über Fehlerquellen, Abhilfemaßnahmen (Root-Cause-Analysis) und strukturierte Aufarbeitung des Vorfalls.", color: "border-primary/30 bg-primary/5", icon: <FileText className="text-primary" /> }
        ].map((phase, idx) => (
          <div key={idx} className={`glass-card p-6 rounded-3xl border ${phase.color}`}>
            <div className="mb-4">
              {phase.icon}
            </div>
            <div className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-1">{phase.zeit}</div>
            <h4 className="text-xl font-black text-white mb-4">{phase.art}</h4>
            <p className="text-muted-foreground leading-relaxed text-sm">{phase.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function GFHaftungTab() {
  return (
    <div className="space-y-6">
      <div className="glass-card p-8 rounded-3xl border-error/20 flex flex-col md:flex-row gap-8 items-center bg-error/5">
        <div className="bg-error/10 p-6 rounded-2xl border border-error/30 text-center min-w-[180px]">
          <Briefcase className="h-8 w-8 text-error mx-auto mb-3" />
          <div className="text-3xl font-black text-white">§ 38</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mt-1">BSIG</div>
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">Persönliche Haftung der Geschäftsleitung</h3>
          <p className="text-muted-foreground/80 leading-relaxed text-sm">Geschäftsleiter (Vorstand, Geschäftsführer) müssen die Maßnahmen zum Risikomanagement <strong className="text-white">billigen, aktiv überwachen</strong> und dafür regelmäßige Schulungen absolvieren. Die Delegation der Verantwortung an die IT-Abteilung schützt nicht vor rechtlichen Konsequenzen.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-3xl border border-border/50">
          <h4 className="text-white font-bold mb-4 flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-warning"/> Direkte Haftungsrisiken</h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-warning mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Die Geschäftsleitung haftet der Einrichtung gegenüber für Schäden, die durch das Unterlassen der Pflichten entstehen.</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-warning mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Ein Verzicht der Einrichtung auf Ersatzansprüche gegenüber der Geschäftsleitung ist <strong>rechtlich unwirksam</strong> (außer bei Insolvenz).</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-warning mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Versicherungen (D&O-Policen) schließen grob fahrlässige Pflichtverletzungen meist explizit aus.</span>
            </li>
          </ul>
        </div>
        <div className="glass-card p-6 rounded-3xl border border-border/50">
          <h4 className="text-white font-bold mb-4 flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-success"/> Schutzmaßnahmen</h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-success mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Implementierung eines dokumentierten, fortlaufenden Informationssicherheits-Managements (ISMS).</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-success mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Persönliche Teilnahme an dedizierten Cyber-Security-Trainings für Führungskräfte (nachweisbar).</span>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-success mt-2 flex-shrink-0"/>
              <span className="text-muted-foreground text-sm">Regelmäßiges Reporting der IT-Sicherheitsverantwortlichen direkt an die Geschäftsführung (mind. vierteljährlich).</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

