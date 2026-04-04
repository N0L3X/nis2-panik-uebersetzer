"use client";

import { Check, ShieldCheck, Zap, BarChart3, Clock, Rocket, Briefcase, Lock, Loader2, X, FileText, Crown, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

const tiers = [
  {
    name: "Starter",
    price: "0",
    billing: "kostenlos",
    description: "NIS2-Betroffenheit erkennen & erste Risiken sehen.",
    badge: null,
    features: [
      "NIS2-Betroffenheits-Quick-Check",
      "24-Fragen Risiko-Analyse",
      "Vorschau Risiko-Matrix (5 Risiken)",
      "Kein Account nötig",
    ],
    locked: [
      "Vollständiger Audit-Report",
      "PDF & HTML Export",
      "IS-Richtlinie",
    ],
    cta: "Kostenlos starten",
    highlight: false,
    color: "border-white/5",
    icon: <ShieldCheck className="h-5 w-5 text-muted-foreground" />,
    priceId: "",
  },
  {
    name: "Einzel-Report",
    price: "97",
    billing: "einmalig",
    description: "Der vollständige Compliance-Report — sofort, einmalig.",
    badge: "Beliebteste Wahl",
    features: [
      "Alles aus Starter",
      "Vollständiger KI-Audit-Report",
      "IS-Richtlinie (§30-konform)",
      "Komplette Risiko-Matrix",
      "Priorisierter Maßnahmenplan",
      "PDF & HTML Export",
      "Analyse-Nachweis (PDF)",
      "30 Tage Report-Zugriff",
    ],
    locked: [],
    cta: "Report sichern — €97",
    highlight: true,
    color: "border-primary/40",
    icon: <FileText className="h-5 w-5 text-primary" />,
    priceId: "price_einzel_report",
  },
  {
    name: "Pro-Flat",
    price: "49",
    billing: "/ Monat",
    description: "Dauerhafte Rechtssicherheit & automatische Updates.",
    badge: "Bestes Preis-Leistung",
    features: [
      "Alles aus Einzel-Report",
      "Unbegrenzte Report-Generierungen",
      "Quartalsweise Compliance-Updates",
      "Laufende Risiko-Überwachung",
      "Anpassung an Gesetzesänderungen",
      "Multi-User Dashboard (3 Nutzer)",
      "Priority E-Mail-Support",
    ],
    locked: [],
    cta: "Pro starten — €49/Monat",
    highlight: false,
    color: "border-white/10",
    icon: <BarChart3 className="h-5 w-5 text-cyan-400" />,
    priceId: "price_pro_flat",
  },
  {
    name: "Enterprise",
    price: "299",
    billing: "/ Monat",
    description: "Für Kanzleien, MSPs und Konzerne mit mehreren Standorten.",
    badge: "Enterprise",
    features: [
      "Alles aus Pro",
      "Bis zu 5 Standorte / Gesellschaften",
      "White-Label PDF (Ihr Logo / Briefkopf)",
      "Eigener Auditor-Support-Chat",
      "DSGVO-Datenverarbeitungsvertrag (AVV)",
      "Quarterly Business Review (QBR)",
      "Unbegrenzte Nutzer",
      "ISO 27001-Vorbereitung (Roadmap-Tool)",
      "SLA: 4h Response-Zeit",
    ],
    locked: [],
    cta: "Enterprise anfragen",
    highlight: false,
    color: "border-violet-500/20",
    icon: <Building2 className="h-5 w-5 text-violet-400" />,
    priceId: "price_enterprise",
  },
];

interface CheckoutModalProps {
  tier: typeof tiers[0];
  onClose: () => void;
}

function CheckoutModal({ tier, onClose }: CheckoutModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError("Bitte loggen Sie sich zuerst ein, um ein Paket zu buchen.");
        setLoading(false);
        return;
      }

      if (tier.name === "Enterprise") {
        window.open("mailto:enterprise@nis2uebersetzer.dc-infosec.de?subject=Enterprise-Anfrage&body=Hallo,%20ich%20interessiere%20mich%20für%20das%20Enterprise-Paket.", "_blank");
        onClose();
        return;
      }

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
        throw new Error(data.error || "Fehler beim Starten des Checkouts");
      }
    } catch (err: any) {
      setError(err.message || "Ein unerwarteter Fehler ist aufgetreten.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-slate-900 border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-white">{tier.name}</h2>
              <p className="text-muted-foreground text-sm mt-1">{tier.description}</p>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-white transition-colors p-1">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="bg-white/5 rounded-2xl p-5 mb-6 border border-white/5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1 font-bold">Ihr Paket</div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">€{tier.price}</span>
              <span className="text-muted-foreground text-sm">{tier.billing}</span>
            </div>
            <ul className="mt-4 space-y-2">
              {tier.features.slice(0, 4).map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
              {tier.features.length > 4 && (
                <li className="text-xs text-muted-foreground/60">+ {tier.features.length - 4} weitere Features</li>
              )}
            </ul>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <Button
            onClick={handleCheckout}
            disabled={loading}
            className="w-full h-14 text-base font-black neo-btn rounded-2xl mb-3"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Verbinde mit Stripe...
              </span>
            ) : tier.name === "Enterprise" ? (
              "Jetzt Enterprise anfragen →"
            ) : (
              `Sicher bezahlen — €${tier.price} ${tier.billing}`
            )}
          </Button>

          <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground/50 uppercase tracking-widest">
            <span className="flex items-center gap-1"><Lock className="h-3 w-3" /> SSL-verschlüsselt</span>
            <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" /> Rechnung mit MwSt.</span>
            <span className="flex items-center gap-1"><Rocket className="h-3 w-3" /> Sofort-Zugriff</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function Pricing() {
  const [checkoutTier, setCheckoutTier] = useState<typeof tiers[0] | null>(null);

  const handleTierClick = (tier: typeof tiers[0]) => {
    if (tier.price === "0") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setCheckoutTier(tier);
  };

  return (
    <section className="py-24 relative overflow-hidden bg-slate-950 border-t border-white/5" id="pricing">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
      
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
            Echte Berater kosten €1.500–3.500 für ein Erstaudit. <br />
            Unser KI-System liefert dasselbe in 15 Minuten.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {tiers.map((tier, idx) => (
            <motion.div
              key={tier.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              className={`glass-card p-8 flex flex-col relative transition-all duration-500 hover:translate-y-[-8px] ${tier.color} ${
                tier.highlight ? "shadow-[0_0_60px_rgba(59,130,246,0.12)] ring-1 ring-primary/30" : ""
              } ${tier.name === "Enterprise" ? "shadow-[0_0_40px_rgba(139,92,246,0.08)] ring-1 ring-violet-500/20" : ""}`}
            >
              {tier.badge && (
                <div className={`absolute top-0 right-6 -translate-y-1/2 px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg ${
                  tier.highlight ? "bg-primary text-primary-foreground" :
                  tier.name === "Enterprise" ? "bg-violet-600 text-white" :
                  "bg-cyan-600 text-white"
                }`}>
                  {tier.badge}
                </div>
              )}

              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-2 rounded-xl border ${
                    tier.highlight ? "bg-primary/20 border-primary/30" :
                    tier.name === "Enterprise" ? "bg-violet-500/20 border-violet-500/30" :
                    "bg-white/5 border-white/10"
                  }`}>
                    {tier.icon}
                  </div>
                  <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                </div>
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-4xl font-black text-white">
                    {tier.price === "0" ? "Gratis" : `€${tier.price}`}
                  </span>
                  {tier.price !== "0" && (
                    <span className="text-muted-foreground text-xs font-bold uppercase tracking-widest">{tier.billing}</span>
                  )}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed">{tier.description}</p>
              </div>

              <ul className="space-y-3 mb-4 flex-1">
                {tier.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground/90">
                    <ShieldCheck className="h-4 w-4 text-primary mt-0.5 flex-none" />
                    <span>{feature}</span>
                  </li>
                ))}
                {tier.locked.map((feature, i) => (
                  <li key={`locked-${i}`} className="flex items-start gap-2.5 text-sm text-muted-foreground/30 line-through">
                    <Lock className="h-4 w-4 mt-0.5 flex-none" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={tier.highlight ? "default" : "outline"}
                onClick={() => handleTierClick(tier)}
                className={`w-full h-11 text-sm font-black uppercase tracking-wide rounded-xl transition-all mt-4 ${
                  tier.highlight ? "neo-btn" :
                  tier.name === "Enterprise" ? "border-violet-500/30 hover:bg-violet-500/10 hover:border-violet-400" :
                  "hover:bg-white/5 border-white/10"
                }`}
              >
                {tier.cta}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Comparator row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-muted-foreground/50 text-sm">
            Alle Preise zzgl. gesetzlicher MwSt. · Sichere Zahlung via Stripe · Rechnung per E-Mail ·{" "}
            <a href="/datenschutz" className="underline underline-offset-2 hover:text-muted-foreground transition-colors">Datenschutz</a>
          </p>
        </motion.div>

        {/* Trust Row */}
        <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-12 opacity-40 grayscale">
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Sichere SEPA-Zahlung</span>
          </div>
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Rechnung mit MwSt.</span>
          </div>
          <div className="flex items-center gap-3">
            <Rocket className="h-5 w-5" />
            <span className="font-bold text-xs uppercase tracking-widest">Sofort-Freischaltung</span>
          </div>
          <div className="flex items-center gap-3">
            <Crown className="h-5 w-5" />
            <span className="font-bold text-xs uppercase tracking-widest">IHK-zertifizierte Advisors</span>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {checkoutTier && (
        <CheckoutModal tier={checkoutTier} onClose={() => setCheckoutTier(null)} />
      )}
    </section>
  );
}
