"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Shield, Database, FileText, Cpu } from "lucide-react";

const LOGS = [
  "Initialisiere Analyse-Modul...",
  "Lade NIS2UmsuCG Referenzdaten...",
  "Prüfe Branchenspezifische Schwellenwerte...",
  "Abgleich mit ISO 27001 Mapping...",
  "Analysiere Risiko-Vektoren...",
  "Generiere IS-Richtlinie (Draft)...",
  "Erstelle Auditor-Briefing...",
  "Finalisiere PDF-Struktur...",
];

export function GeneratingView() {
  const [logIndex, setLogIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLogIndex((prev) => (prev < LOGS.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-mesh">
      <div className="w-full max-w-xl">
        
        <div className="flex flex-col items-center text-center">
          
          {/* Main Animated Icon */}
          <div className="relative mb-12">
            <motion.div 
              className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <div className="relative h-24 w-24 rounded-3xl glass border border-primary/30 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.2)]">
              <Cpu className="h-12 w-12 text-primary animate-pulse" />
            </div>
            <motion.div 
              className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-background border border-primary/40 flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="h-4 w-4 text-primary animate-spin" />
            </motion.div>
          </div>

          <h2 className="text-4xl font-black tracking-tighter text-white mb-4 uppercase">
            KI-Analyse <span className="text-primary italic">läuft</span>
          </h2>
          <p className="text-muted-foreground text-lg mb-12 max-w-sm">
            Ihre auditfähigen Dokumente werden basierend auf Ihren Antworten individuell generiert.
          </p>

          {/* Terminal Console */}
          <div className="w-full glass-card overflow-hidden bg-black/40 border-white/5 shadow-2xl rounded-2xl">
            <div className="bg-white/5 px-4 py-2 border-b border-white/5 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/60 ml-2">nis2_generator_v4.log</span>
            </div>
            
            <div className="p-6 font-mono text-sm h-48 overflow-hidden flex flex-col justify-end">
              <div className="space-y-2">
                {LOGS.slice(0, logIndex + 1).map((log, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                  >
                    <span className="text-primary/40">[{new Date().toLocaleTimeString('de-DE', { hour12: false })}]</span>
                    <span className={i === logIndex ? "text-primary" : "text-muted-foreground/60"}>
                      {i === logIndex ? "> " : "✓ "}{log}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Progress indicator */}
            <div className="h-1 bg-white/5 w-full relative">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-primary"
                initial={{ width: "0%" }}
                animate={{ width: `${((logIndex + 1) / LOGS.length) * 100}%` }}
                transition={{ duration: 1.5 }}
              />
            </div>
          </div>

          {/* Status Indicators */}
          <div className="mt-12 flex gap-8">
            <div className="flex flex-col items-center gap-2 opacity-50">
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Secure</span>
            </div>
            <div className="flex flex-col items-center gap-2 opacity-50">
              <Database className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Syncing</span>
            </div>
            <div className="flex flex-col items-center gap-2 opacity-50">
              <FileText className="h-5 w-5 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Drafting</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
