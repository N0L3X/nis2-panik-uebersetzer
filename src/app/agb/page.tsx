"use client";

import { Shield, FileText, ArrowLeft, AlertTriangle, CreditCard, Ban, Scale, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function AGBPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 pt-32 pb-20 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[150px]" />
        <div className="absolute bottom-[15%] right-[10%] w-[35%] h-[35%] rounded-full bg-accent/5 blur-[120px]" />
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
                <Scale className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">
                AGB.
              </h1>
            </div>

            <div className="prose prose-invert max-w-none space-y-16">

              {/* §1 Geltungsbereich */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> § 1 Geltungsbereich
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für alle Verträge zwischen
                    Deniz Ceylan, DC INFOSEC, Robertstraße 30, 44809 Bochum (nachfolgend &quot;Anbieter&quot;)
                    und dem Kunden über die Nutzung der SaaS-Plattform &quot;NIS2-Panik-Übersetzer&quot;
                    (nachfolgend &quot;Dienst&quot;).
                  </p>
                  <p>
                    Der Dienst richtet sich ausschließlich an Unternehmer im Sinne des § 14 BGB.
                    Mit der Registrierung oder dem Kauf eines Reports bestätigt der Kunde, dass er
                    in Ausübung seiner gewerblichen oder selbstständigen beruflichen Tätigkeit handelt.
                  </p>
                  <p>
                    Abweichende Geschäftsbedingungen des Kunden werden nicht anerkannt, es sei denn,
                    der Anbieter stimmt ihrer Geltung ausdrücklich schriftlich zu.
                  </p>
                </div>
              </section>

              {/* §2 Leistungsbeschreibung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Shield className="h-4 w-4" /> § 2 Leistungsbeschreibung
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Der Anbieter stellt eine KI-gestützte Webplattform zur Ersteinschätzung der
                    NIS2-Compliance bereit. Der Dienst umfasst:
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>NIS2-Betroffenheits-QuickCheck (kostenlos)</li>
                    <li>Detaillierter Fragebogen mit KI-gestützter Auswertung</li>
                    <li>Generierung eines Compliance-Audit-Reports (je nach Tarif)</li>
                    <li>Export als PDF/HTML (je nach Tarif)</li>
                  </ul>
                  <p>
                    <strong>Wichtiger Hinweis:</strong> Der Dienst stellt eine automatisierte Ersteinschätzung dar
                    und ersetzt keine Rechtsberatung, formale Zertifizierung oder ein Audit durch
                    zugelassene Prüfer. Der Report dient ausschließlich der internen Orientierung.
                  </p>
                </div>
              </section>

              {/* §3 Vertragsschluss */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <FileText className="h-4 w-4" /> § 3 Vertragsschluss & Tarife
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Der Vertrag kommt mit Abschluss des Bestellvorgangs über den Zahlungsdienstleister
                    Stripe zustande. Folgende Tarife stehen zur Verfügung:
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { name: "Starter", price: "Kostenlos", desc: "QuickCheck + Basis-Report (eingeschränkt)" },
                      { name: "Einzel-Report", price: "97 EUR einmalig", desc: "Vollständiger KI-Audit-Report mit PDF-Export" },
                      { name: "Pro-Flat", price: "49 EUR/Monat", desc: "Unbegrenzte Reports, Dashboard, Prioritäts-Support" },
                      { name: "Enterprise", price: "299 EUR/Monat", desc: "Multi-Mandant, White-Label PDF, API-Zugang" },
                    ].map((tier, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/5">
                        <div className="text-white font-bold text-sm">{tier.name}</div>
                        <div className="text-primary text-xs font-bold mt-1">{tier.price}</div>
                        <div className="text-muted-foreground/70 text-xs mt-2">{tier.desc}</div>
                      </div>
                    ))}
                  </div>
                  <p>
                    Alle Preise verstehen sich netto. Gemäß § 19 UStG wird keine Umsatzsteuer erhoben.
                  </p>
                </div>
              </section>

              {/* §4 Zahlung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" /> § 4 Zahlung & Abrechnung
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Die Zahlungsabwicklung erfolgt über Stripe, Inc. Mit dem Kauf akzeptiert der
                    Kunde zusätzlich die Nutzungsbedingungen von Stripe.
                  </p>
                  <p>
                    Bei Abonnements (Pro-Flat, Enterprise) erfolgt die Abrechnung monatlich im
                    Voraus. Die Zahlung ist sofort bei Fälligkeit zu leisten. Bei Zahlungsverzug
                    behält sich der Anbieter das Recht vor, den Zugang zum Dienst zu sperren.
                  </p>
                </div>
              </section>

              {/* §5 Kündigung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Clock className="h-4 w-4" /> § 5 Laufzeit & Kündigung
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    <strong>Einzel-Reports:</strong> Einmaliger Kauf, keine Laufzeit. Der Report bleibt
                    dauerhaft im Kundenkonto abrufbar.
                  </p>
                  <p>
                    <strong>Abonnements:</strong> Die Mindestlaufzeit beträgt einen Monat. Das Abonnement
                    verlängert sich automatisch um jeweils einen weiteren Monat, sofern es nicht
                    mit einer Frist von 3 Tagen zum Ende des Abrechnungszeitraums gekündigt wird.
                  </p>
                  <p>
                    Die Kündigung kann über das Kundendashboard oder per E-Mail an admin@dc-infosec.de erfolgen.
                    Nach Kündigung wird der Account auf den Starter-Tarif herabgestuft.
                  </p>
                </div>
              </section>

              {/* §6 Haftung */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" /> § 6 Haftungsausschluss & Gewährleistung
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Der Dienst nutzt KI-Technologie (Google Gemini) zur Analyse. Die generierten
                    Reports stellen <strong>keine Rechtsberatung</strong> dar und begründen keine
                    Garantie für NIS2-Konformität.
                  </p>
                  <p>
                    Der Anbieter haftet unbeschränkt für Schäden aus der Verletzung des Lebens,
                    des Körpers oder der Gesundheit sowie für vorsätzlich oder grob fahrlässig
                    verursachte Schäden. Im Übrigen ist die Haftung auf den vorhersehbaren,
                    vertragstypischen Schaden begrenzt, maximal jedoch auf den Wert des jeweiligen
                    Auftrags.
                  </p>
                  <p>
                    Eine Haftung für mittelbare Schäden, entgangenen Gewinn oder Datenverlust
                    ist — soweit gesetzlich zulässig — ausgeschlossen.
                  </p>
                  <p>
                    Der Anbieter gewährleistet eine Verfügbarkeit des Dienstes von 95 % im
                    Jahresmittel. Geplante Wartungsfenster sind hiervon ausgenommen.
                  </p>
                </div>
              </section>

              {/* §7 Datenschutz */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Shield className="h-4 w-4" /> § 7 Datenschutz & Datenverarbeitung
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Details zur Verarbeitung personenbezogener Daten entnehmen Sie unserer{" "}
                    <a href="/datenschutz" className="text-primary hover:underline">
                      Datenschutzerklärung
                    </a>.
                  </p>
                  <p>
                    Die im Fragebogen eingegebenen Unternehmensdaten werden zur Report-Generierung
                    an die Google Gemini API übermittelt. Die Daten werden nicht für Trainingszwecke
                    verwendet und nach der Verarbeitung nicht bei Google gespeichert (API-Modus).
                  </p>
                  <p>
                    Generierte Reports werden verschlüsselt in der Supabase-Datenbank (EU-Region)
                    gespeichert und sind nur dem jeweiligen Kontoinhaber zugänglich.
                  </p>
                </div>
              </section>

              {/* §8 Widerruf */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Ban className="h-4 w-4" /> § 8 Kein Widerrufsrecht für Unternehmer
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Da sich der Dienst ausschließlich an Unternehmer richtet, besteht kein
                    gesetzliches Widerrufsrecht gemäß §§ 312g, 355 BGB.
                  </p>
                  <p>
                    Der Kunde erklärt sich bei Kauf eines Einzel-Reports ausdrücklich damit
                    einverstanden, dass der Anbieter mit der Ausführung des Vertrages (Report-Generierung)
                    vor Ablauf einer etwaigen Widerrufsfrist beginnt.
                  </p>
                </div>
              </section>

              {/* §9 Schlussbestimmungen */}
              <section>
                <h2 className="text-primary font-bold uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                  <Scale className="h-4 w-4" /> § 9 Schlussbestimmungen
                </h2>
                <div className="text-muted-foreground leading-relaxed space-y-4">
                  <p>
                    Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist Bochum,
                    sofern der Kunde Kaufmann, juristische Person des öffentlichen Rechts oder
                    öffentlich-rechtliches Sondervermögen ist.
                  </p>
                  <p>
                    Sollten einzelne Bestimmungen dieser AGB unwirksam sein oder werden, bleibt
                    die Wirksamkeit der übrigen Bestimmungen unberührt. Die unwirksame Bestimmung
                    wird durch eine wirksame ersetzt, die dem wirtschaftlichen Zweck der
                    unwirksamen Bestimmung am nächsten kommt.
                  </p>
                  <p>
                    Der Anbieter behält sich das Recht vor, diese AGB mit einer Ankündigungsfrist
                    von 14 Tagen zu ändern. Änderungen werden per E-Mail mitgeteilt. Widerspricht
                    der Kunde nicht innerhalb von 14 Tagen nach Zugang, gelten die geänderten AGB
                    als angenommen.
                  </p>
                </div>
              </section>

              <div className="mt-20 pt-10 border-t border-white/5 text-[10px] text-muted-foreground/50 uppercase tracking-widest text-center">
                Stand: April 2026. DC INFOSEC — Bochum.
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
