"use client";

import { X, ShieldCheck, ScrollText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LegalModal({ isOpen, onClose }: LegalModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 md:p-10"
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[85vh] overflow-hidden glass-card shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col relative"
            >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-lg">
                  <ScrollText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight">§ 30 BSIG (neu)</h3>
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Risikomanagementmaßnahmen</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-white/10 rounded-full">
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="p-8 overflow-y-auto custom-scrollbar bg-mesh/50">
              <div className="prose prose-invert max-w-none">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-8 italic text-sm leading-relaxed text-primary/90">
                  "Besonders wichtige und wichtige Einrichtungen sind verpflichtet, geeignete, verhältnismäßige und wirksame technische und organisatorische Maßnahmen zu ergreifen, um Störungen der Verfügbarkeit, Integrität und Vertraulichkeit der genutzten informationstechnischen Systeme zu vermeiden."
                </div>

                <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                  <div className="w-1.5 h-4 bg-primary rounded-full" />
                  Wesentliche Anforderungen gemäß § 30:
                </h4>
                
                <ul className="space-y-4 list-none pl-0">
                  {[
                    "Konzepte zur Risikoanalyse und Informationssicherheit",
                    "Bewältigung von Sicherheitsvorfällen (Incident Management)",
                    "Aufrechterhaltung des Betriebs (Backup & Disaster Recovery)",
                    "Sicherheit der Lieferkette (Supply Chain Security)",
                    "Sicherheit bei Erwerb, Entwicklung und Wartung",
                    "Schulung im Bereich Cybersicherheit & Cyberhygiene",
                    "Einsatz von Multi-Faktor-Authentifizierung (2FA)",
                    "Verwendung von Kryptografie und Verschlüsselung"
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-muted-foreground bg-white/5 p-3 rounded-lg border border-white/5">
                      <ShieldCheck className="h-4 w-4 text-primary mt-1 flex-none" />
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-10 pt-6 border-t border-white/10 text-[10px] text-muted-foreground leading-relaxed uppercase tracking-tighter">
                  Der NIS2-Panik-Übersetzer hilft Ihnen, diese gesetzlichen Anforderungen (§ 30 BSIG) durch automatisierte Dokumentenerstellung und Risikoanalyse effizient zu erfüllen.
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/10 bg-white/5 flex justify-end">
              <Button onClick={onClose} className="neo-btn w-full sm:w-auto h-12 px-8">
                Verstanden
              </Button>
            </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
