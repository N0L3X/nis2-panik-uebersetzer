"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Zap, Clock, FileText, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Betroffenheit, QuickCheckAnswers } from "@/lib/types";

interface BetroffenheitResultProps {
  result: {
    betroffenheit: Betroffenheit;
    erklaerung: string;
    details: string[];
  };
  quickCheckAnswers: QuickCheckAnswers;
  onContinue: () => void;
  onBack: () => void;
}

const BETROFFENHEIT_CONFIG: Record<
  Betroffenheit,
  { label: string; color: string; bgColor: string; borderColor: string; icon: string; ctaText: string }
> = {
  wesentlich: {
    label: "Wesentliche Einrichtung",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-950/30",
    borderColor: "border-red-200 dark:border-red-800",
    icon: "🔴",
    ctaText: "Sie müssen handeln. Lassen Sie uns Ihre Dokumente erstellen.",
  },
  wichtig: {
    label: "Wichtige Einrichtung",
    color: "text-orange-600 dark:text-orange-400",
    bgColor: "bg-orange-50 dark:bg-orange-950/30",
    borderColor: "border-orange-200 dark:border-orange-800",
    icon: "🟠",
    ctaText: "Sie sollten handeln. Lassen Sie uns Ihre Dokumente erstellen.",
  },
  lieferkette: {
    label: "Betroffenheit über Lieferkette",
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-50 dark:bg-amber-950/30",
    borderColor: "border-amber-200 dark:border-amber-800",
    icon: "🟡",
    ctaText: "Ihr Auftraggeber wird Nachweise verlangen. Bereiten Sie sich vor.",
  },
  nicht_betroffen: {
    label: "Wahrscheinlich nicht direkt betroffen",
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-50 dark:bg-green-950/30",
    borderColor: "border-green-200 dark:border-green-800",
    icon: "🟢",
    ctaText: "Trotzdem sinnvoll: Machen Sie den vollen Check für Ihre IT-Sicherheit.",
  },
};

export function BetroffenheitResult({
  result,
  quickCheckAnswers,
  onContinue,
  onBack,
}: BetroffenheitResultProps) {
  const config = BETROFFENHEIT_CONFIG[result.betroffenheit];

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl relative">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Analyse Abgeschlossen</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-white uppercase leading-none">
            Ihr Ergebnis
          </h2>
        </div>

        <div className="glass-card p-1">
          <div className="bg-background/60 backdrop-blur-3xl rounded-[calc(var(--radius-lg)-4px)] overflow-hidden">
            
            {/* Header / Status Section */}
            <div className={`p-8 md:p-12 text-center border-b border-white/5 relative overflow-hidden`}>
              <div className={`absolute inset-0 ${config.bgColor} opacity-20 pointer-events-none`} />
              <div className="relative z-10">
                <div className="text-7xl mb-6 filter drop-shadow-[0_0_20px_rgba(255,255,255,0.3)] transform hover:scale-110 transition-transform duration-500 cursor-default">
                  {config.icon}
                </div>
                <div className={`inline-block px-5 py-2 rounded-xl border ${config.borderColor} bg-black/40 backdrop-blur-md ${config.color} text-xs font-black uppercase tracking-[0.2em] mb-6 shadow-xl`}>
                  {config.label}
                </div>
                <h3 className="text-2xl md:text-4xl font-black text-white leading-tight tracking-tighter px-4 uppercase">
                  {result.erklaerung}
                </h3>
              </div>
            </div>

            <div className="p-8 md:p-12 space-y-12">
              {/* Why Section */}
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary whitespace-nowrap">Analyse-Details</span>
                  <div className="h-px w-full bg-gradient-to-r from-primary/30 to-transparent" />
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  {result.details.map((detail, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * i }}
                      className="flex items-start gap-4 p-5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-primary/30 transition-all hover:bg-white/[0.05] group"
                    >
                      <div className={`mt-1.5 h-2 w-2 rounded-full flex-none shadow-[0_0_10px_currentColor] ${config.color}`} />
                      <p className="text-zinc-100 text-sm leading-relaxed font-semibold">
                        {detail}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Data Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-black/20 border border-white/5 shadow-inner">
                {[
                  { label: "Organisation", val: quickCheckAnswers.firmenname || "Nicht angegeben" },
                  { label: "Sektor", val: quickCheckAnswers.branche },
                  { label: "Personal", val: quickCheckAnswers.mitarbeiter },
                  { label: "Umsatz", val: quickCheckAnswers.umsatz },
                ].map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{item.label}</p>
                    <p className="text-[11px] text-white font-bold truncate uppercase">{item.val}</p>
                  </div>
                ))}
              </div>

              {/* Action Section */}
              <div className="pt-8 text-center space-y-10 border-t border-white/5">
                <div className="space-y-4">
                  <p className="text-xl md:text-2xl text-white font-black uppercase tracking-tight italic">
                    {config.ctaText}
                  </p>
                  
                  <div className="flex flex-col items-center gap-8">
                    <Button
                      size="lg"
                      onClick={onContinue}
                      className="neo-btn h-20 px-16 text-xl group shadow-[0_0_40px_rgba(59,130,246,0.3)] hover:shadow-primary/50 transition-all border-0 relative overflow-hidden"
                      id="start-fragebogen-button"
                    >
                      <motion.div 
                        className="absolute inset-0 bg-white/10 translate-x-[-100%]" 
                        animate={{ translateX: ["100%", "-100%"] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      />
                      <span className="relative z-10 flex items-center gap-4">
                        NIS2-Check fortsetzen
                        <Zap className="h-6 w-6 fill-current group-hover:rotate-12 transition-transform" />
                      </span>
                    </Button>
                    
                    <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                      <span className="flex items-center gap-2 border-b border-white/10 pb-1"><Clock className="h-3 w-3 text-primary" /> Aufwand: ~10 Min.</span>
                      <span className="flex items-center gap-2 border-b border-white/10 pb-1"><FileText className="h-3 w-3 text-primary" /> Umfang: 20 Audit-Punkte</span>
                      <span className="flex items-center gap-2 text-primary bg-primary/10 px-2 py-1 rounded">Vollständig NIS2-konform</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  onClick={onBack}
                  className="text-muted-foreground hover:text-white uppercase text-[9px] font-black tracking-[0.3em] h-10 px-8 opacity-40 hover:opacity-100 transition-all"
                >
                  ← Zurück / Korrigieren
                </Button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
