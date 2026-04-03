"use client";

import { Shield, Lock, FileText, ArrowLeft, CheckCircle2, UserCheck, Eye, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function DatenschutzPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 pt-32 pb-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[5%] left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[150px]" />
        <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <Button 
          variant="ghost" 
          onClick={() => router.push("/")}
          className="mb-12 text-muted-foreground hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Zurück zur Startseite
        </Button>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-10 md:p-16 border-white/5"
          >
            <div className="flex items-center gap-4 mb-16">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Lock className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">
                Datenschutz.
              </h1>
            </div>

            <div className="prose prose-invert max-w-none space-y-16">
              
              {/* Einleitung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Shield className="h-4 w-4" /> 1. Datenschutz auf einen Blick
                </h2>
                <div className="text-muted-foreground leading-relaxed">
                  <p className="mb-4">
                    Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, 
                    wenn Sie unsere Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
                  </p>
                  <p>
                    <strong>Verantwortliche Stelle:</strong> <br />
                    Deniz Ceylan — DC INFOSEC <br />
                    Robertstraße 30, 44809 Bochum <br />
                    E-Mail: admin@dc-infosec.de
                  </p>
                </div>
              </section>

              {/* Datenerfassung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Database className="h-4 w-4" /> 2. Datenerfassung auf dieser Website
                </h2>
                <div className="space-y-6 text-muted-foreground">
                  <div>
                    <h3 className="text-white font-bold mb-2">Wie erfassen wir Ihre Daten?</h3>
                    <p>
                      Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. 
                      Hierbei kann es sich z. B. um Daten handeln, die Sie in ein Kontaktformular oder den NIS2-Check eingeben.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-white font-bold mb-2">Wofür nutzen wir Ihre Daten?</h3>
                    <p>
                      Ein Teil der Daten wird erhoben, um eine fehlerfreie Bereitstellung der Website zu gewährleisten. 
                      Andere Daten können zur Analyse Ihres Nutzerverhaltens verwendet werden (z. B. Optimierung des Check-Prozesses).
                    </p>
                  </div>
                </div>
              </section>

              {/* Cloud Services */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Eye className="h-4 w-4" /> 3. Dienste von Drittanbietern
                </h2>
                <div className="space-y-4 text-muted-foreground">
                  <p>
                    Wir nutzen folgende Dienste zur Bereitstellung unserer Plattform:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Vercel:</strong> Hosting unserer Webanwendung.</li>
                    <li><strong>Supabase:</strong> Datenbank und Authentifizierung.</li>
                    <li><strong>Google Gemini API:</strong> Analyse Ihrer Eingaben zur Erstellung des NIS2-Reports.</li>
                    <li><strong>Stripe:</strong> Abwicklung der Zahlungen.</li>
                  </ul>
                  <p className="text-sm italic">
                    Mit allen Anbietern wurden Verträge zur Auftragsverarbeitung (AVV) gemäß Art. 28 DSGVO geschlossen.
                  </p>
                </div>
              </section>

              {/* Rechte */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <UserCheck className="h-4 w-4" /> 4. Ihre Betroffenenrechte
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    "Recht auf Auskunft (Art. 15 DSGVO)",
                    "Recht auf Berichtigung (Art. 16 DSGVO)",
                    "Recht auf Löschung (Art. 17 DSGVO)",
                    "Recht auf Einschränkung (Art. 18 DSGVO)",
                    "Recht auf Datenübertragbarkeit (Art. 20 DSGVO)",
                    "Widerspruchsrecht (Art. 21 DSGVO)"
                  ].map((right, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      <span className="text-xs font-medium text-white/80">{right}</span>
                    </div>
                  ))}
                </div>
              </section>

              <div className="mt-20 pt-10 border-t border-white/5 text-[10px] text-muted-foreground/50 uppercase tracking-widest text-center">
                Stand: März 2026. <br />
                Erstellt mit Unterstützung von eRecht24 & Antigravity Security.
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
