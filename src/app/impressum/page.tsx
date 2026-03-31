"use client";

import { Shield, Mail, MapPin, Phone, Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function ImpressumPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 pt-32 pb-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[10%] right-[10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[10%] left-[10%] w-[40%] h-[40%] rounded-full bg-accent/5 blur-[120px]" />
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
            <div className="flex items-center gap-4 mb-12">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Building2 className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">
                Impressum.
              </h1>
            </div>

            <div className="prose prose-invert max-w-none space-y-12">
              {/* Anbieter */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Angaben gemäß § 5 TMG
                </h2>
                <div className="text-muted-foreground leading-relaxed text-lg italic">
                  NIS2-Panik-Übersetzer GmbH (i.Gr.) <br />
                  Musterstraße 123 <br />
                  10115 Berlin <br />
                  Deutschland
                </div>
              </section>

              {/* Vertretung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Shield className="h-4 w-4" /> Vertreten durch
                </h2>
                <div className="text-muted-foreground leading-relaxed text-lg">
                  Max Mustermann (Geschäftsführer)
                </div>
              </section>

              {/* Kontakt */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Mail className="h-4 w-4" /> Kontakt
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-muted-foreground">
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
                    <Phone className="h-5 w-5 text-primary" />
                    <span>+49 (0) 30 12345678</span>
                  </div>
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/5">
                    <Mail className="h-5 w-5 text-primary" />
                    <span>hallo@nis2-panik.de</span>
                  </div>
                </div>
              </section>

              {/* Register */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Building2 className="h-4 w-4" /> Registereintrag
                </h2>
                <div className="text-muted-foreground leading-relaxed">
                  Eintragung im Handelsregister. <br />
                  Registergericht: Amtsgericht Berlin (Charlottenburg) <br />
                  Registernummer: HRB 123456 B
                </div>
              </section>

              {/* USt-ID */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6">Umsatzsteuer-ID</h2>
                <div className="text-muted-foreground leading-relaxed">
                  Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: <br />
                  DE123456789
                </div>
              </section>

              <div className="mt-20 pt-10 border-t border-white/5 text-[10px] text-muted-foreground/50 uppercase tracking-widest text-center">
                Quelle: Erstellt mit dem Impressum-Generator von eRecht24. (Platzhalter)
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
