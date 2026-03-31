import { Check, ShieldCheck, Zap, BarChart3, Clock, Rocket, Briefcase, Lock, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const tiers = [
  {
    name: "Starter",
    price: "0",
    billing: "einmalig",
    description: "Perfekt zum Kennenlernen der NIS2-Betroffenheit.",
    features: [
      "NIS2-Betroffenheits-Quick-Check",
      "Basis-Risikoanalyse (Online)",
      "Vorschau Maßnahmenliste",
      "Kein Account nötig",
    ],
    cta: "Kostenlos starten",
    highlight: false,
    priceId: "",
  },
  {
    name: "Audit-Pro",
    price: "499",
    billing: "einmalig",
    description: "Vollständige Dokumentation für Ihr erstes Audit.",
    features: [
        "Alles aus Starter",
        "Vollständiger KI-Audit-Report",
        "Detaillierte IS-Richtlinie PDF",
        "Komplette Risiko-Matrix PDF",
        "Priorisierter Maßnahmenplan",
        "Zertifikat der Erstprüfung",
    ],
    cta: "Jetzt Report sichern",
    highlight: true,
    priceId: "price_audit_pro",
  },
  {
    name: "Compliance-Flat",
    price: "159",
    billing: "/ Monat",
    description: "Dauerhafte Rechtssicherheit und Begleitung.",
    features: [
      "Alles aus Audit-Pro",
      "Quartalsweise Compliance-Updates",
      "Laufende Risiko-Überwachung",
      "Premium Auditor-Support",
      "Anpassung an Gesetzesänderungen",
      "Multi-User Dashboard",
    ],
    cta: "Sorgenfrei abonnieren",
    highlight: false,
    priceId: "price_compliance_flat",
  },
];

export function Pricing() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleCheckout = async (tier: typeof tiers[0]) => {
    if (tier.price === "0") return; // Starter is handled differently (anonymous)

    try {
      setLoading(tier.name);

      // 1. Check if user is logged in
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Find the auth button or trigger a login event
        // For now, we'll just redirect them to start the check which triggers auth
        window.scrollTo({ top: 0, behavior: "smooth" });
        alert("Bitte loggen Sie sich zuerst ein, um ein Paket zu buchen.");
        return;
      }

      // 2. Call our checkout API
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          priceId: tier.priceId,
          tierName: tier.name,
          userId: user.id,
          userEmail: user.email,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Unerwarteter Fehler beim Checkout");
      }
    } catch (error: any) {
      console.error("Checkout Error:", error);
      alert(error.message || "Es gab ein Problem beim Starten des Checkouts.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <section className="py-24 relative overflow-hidden bg-slate-950 border-t border-white/5">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4"
          >
            <Zap className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Preise & Pläne</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-black text-white mb-6 uppercase tracking-tight"
          >
            WÄHLEN SIE IHRE <span className="text-primary italic">SECURITY-STUFE.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground text-lg"
          >
            Transparente Preise für nachhaltige Compliance. <br />
            Sparen Sie Wochen an Beraterkosten durch automatisierte KI-Analyse.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {tiers.map((tier, idx) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className={`glass-card p-10 flex flex-col relative transition-all duration-500 hover:translate-y-[-10px] ${
                tier.highlight ? "border-primary/50 shadow-[0_0_50px_rgba(59,130,246,0.1)] ring-1 ring-primary/20 outline outline-primary/5 shadow-2xl" : "border-white/5"
              }`}
            >
              {tier.highlight && (
                <div className="absolute top-0 right-10 -translate-y-1/2 bg-primary text-primary-foreground px-4 py-1 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">
                  Empfohlen
                </div>
              )}

              <div className="mb-8 p-1">
                <h3 className="text-xl font-bold text-white mb-2">{tier.name}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black text-white text-glow">
                    {tier.price === "Auf Anfrage" ? "" : "€"}
                    {tier.price}
                  </span>
                  <span className="text-muted-foreground text-sm font-bold uppercase tracking-widest">{tier.billing}</span>
                </div>
                <p className="text-muted-foreground text-sm mt-4 min-h-[40px] leading-relaxed">
                  {tier.description}
                </p>
              </div>

              <ul className="space-y-4 mb-10 flex-1">
                {tier.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground/80">
                    <ShieldCheck className="h-4 w-4 text-primary mt-0.5 flex-none" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={tier.highlight ? "default" : "outline"}
                disabled={loading !== null}
                onClick={() => {
                  if (tier.price === "0") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  } else {
                    handleCheckout(tier);
                  }
                }}
                className={`w-full h-12 text-sm font-black uppercase tracking-widest rounded-xl transition-all ${
                  tier.highlight ? "neo-btn" : "hover:bg-white/5 border-white/10"
                }`}
              >
                {loading === tier.name ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  tier.cta
                )}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Legal Trust Footer */}
        <div className="mt-20 flex flex-col md:flex-row items-center justify-center gap-12 opacity-40 grayscale">
            <div className="flex items-center gap-3">
                <Lock className="h-6 w-6" />
                <span className="font-bold text-xs uppercase tracking-widest">Sichere SEPA-Zahlung</span>
            </div>
            <div className="flex items-center gap-3">
                <Briefcase className="h-6 w-6" />
                <span className="font-bold text-xs uppercase tracking-widest">Rechnung mit MwSt.</span>
            </div>
            <div className="flex items-center gap-3">
                <Rocket className="h-6 w-6" />
                <span className="font-bold text-xs uppercase tracking-widest">Sofort-Freischaltung</span>
            </div>
        </div>
      </div>
    </section>
  );
}
