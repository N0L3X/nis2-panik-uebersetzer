# NIS2-Panik-Übersetzer

![Status](https://img.shields.io/badge/Status-Live-brightgreen)
![Version](https://img.shields.io/badge/Version-1.2.1-blue)
![Stack](https://img.shields.io/badge/Stack-Next.js%2016%20%7C%20Supabase%20%7C%20Gemini%20AI-blueviolet)
![Payments](https://img.shields.io/badge/Payments-Stripe%20Live-orange)

**Live:** [nis2uebersetzer.dc-infosec.de](https://nis2uebersetzer.dc-infosec.de)

---

## Das Problem

Über **30.000 Unternehmen** in Deutschland sind von der NIS2-Richtlinie (NIS2UmsuCG) betroffen. Die meisten wissen es nicht. Die, die es wissen, verstehen nicht was konkret zu tun ist.

Der Gesetzestext ist 80 Seiten lang, voller Verweise auf andere Richtlinien und EU-Anhänge. Berater berechnen für einen ersten Überblick gerne 2.000–5.000 €. Bußgelder bei Nichteinhaltung: bis zu **10 Mio. €** oder 2% des Jahresumsatzes — mit persönlicher Haftung der Geschäftsleitung.

**Der NIS2-Panik-Übersetzer macht aus gesetzlichem Kauderwelsch einen konkreten Handlungsplan — in 5 Minuten, für unter 100 €.**

---

## Was es tut

### 1. Quick-Check (kostenlos)
3 Fragen. 30 Sekunden. Sofortantwort: Bin ich wesentliche Einrichtung, wichtige Einrichtung, Lieferketten-betroffen oder nicht betroffen?

Die Einstufungslogik folgt exakt den Schwellenwerten aus Anhang I und II des NIS2UmsuCG — keine Marketing-Floskeln, echte Rechtsgrundlage.

### 2. KI-gestützter Tiefenscan
20 Fragen zu Infrastruktur, Zugangskontrollen, Backup-Konzept, Patch-Management, Incident-Response, Lieferketten-Risiko und mehr. Basierend auf den technischen Anforderungen aus Art. 21 NIS2.

### 3. AI-Report mit Maßnahmenplan
Google Gemini 2.5 Pro generiert einen vollständigen, unternehmensspezifischen Report:
- Risikoniveau je Kategorie (Kritisch / Hoch / Mittel / Niedrig)
- Priorisierter Maßnahmenplan mit konkreten Handlungsschritten
- Zeitplan und Ressourcenabschätzung
- Compliance-Status nach aktuellem Rechtsstand
- PDF-Export (Puppeteer)

### 4. Dashboard & Compliance-Tracking
Reports speichern, Fortschritt tracken, Compliance-Zertifikate generieren.

---

## Pricing

| Tier | Preis | Inhalt |
|------|-------|--------|
| Starter | Kostenlos | Quick-Check + Betroffenheits-Einstufung |
| Einzel-Report | 97 € (einmalig) | Vollständiger KI-Report + PDF-Export |
| Pro-Flat | 49 €/Monat | Unbegrenzte Reports + Dashboard + Updates |
| Enterprise | 299 €/Monat | Alles aus Pro + Quarterly Business Review |

---

## Tech Stack

| Layer | Technologie |
|-------|-------------|
| Framework | Next.js 16 (App Router, React Server Components) |
| Auth & DB | Supabase (PostgreSQL + RLS + Realtime) |
| AI Engine | Google Gemini 2.5 Pro |
| Payments | Stripe (Checkout + Webhooks + Billing Portal) |
| PDF Export | Puppeteer (Server-Side Rendering) |
| Email | Nodemailer + Strato SMTP |
| Deployment | Cloudflare Tunnel → Self-Hosted (Kali Linux) |
| Styling | Tailwind CSS + Framer Motion |

---

## Architektur

```
┌──────────────────────────────────────────────────┐
│               Next.js 16 App Router               │
│                                                  │
│  Landing → Quick-Check → Fragebogen              │
│         → AI Report Generation → Dashboard       │
│                                                  │
│  Supabase Auth          Stripe Checkout          │
└──────────┬──────────────────────┬────────────────┘
           │                      │
    ┌──────▼──────┐        ┌──────▼──────┐
    │  Supabase   │        │   Stripe    │
    │  Postgres   │        │   Webhooks  │
    │  + RLS      │        │   + Portal  │
    └─────────────┘        └─────────────┘
           │
    ┌──────▼──────────────────────┐
    │   Google Gemini 2.5 Pro      │
    │   /api/generate-report       │
    │   Streaming → structured     │
    │   JSON Report                │
    └─────────────────────────────┘
```

---

## Betroffenheits-Logik

Einstufung nach NIS2UmsuCG (§ 28, Anhang I/II):

```
Wesentliche Einrichtung  →  Sektor Anhang I  +  ≥250 MA  oder  ≥50 Mio. € Umsatz
Wichtige Einrichtung     →  Sektor Anhang II +  ≥50 MA   oder  ≥10 Mio. € Umsatz
Lieferkette              →  Zulieferer kritischer Infrastruktur (größenunabhängig)
Nicht betroffen          →  Kein NIS2-Sektor + Schwellenwerte nicht erreicht
```

Betroffene Sektoren (Auszug): Energie, Gesundheit, IT/TK, Logistik, Produktion, Lebensmittel, Kanzleien.

---

## Setup

```bash
git clone https://github.com/N0L3X/nis2-panik-uebersetzer
cd nis2-panik-uebersetzer
npm install
cp .env.example .env.local   # .env.example folgt
```

### Umgebungsvariablen

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google AI
GOOGLE_API_KEY=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Email (SMTP)
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
```

```bash
npm run dev      # localhost:3000
npm run build    # Production Build
```

---

## API Routes

| Route | Methode | Funktion |
|-------|---------|----------|
| `/api/generate-report` | POST | Gemini AI Report-Generierung (Streaming) |
| `/api/checkout` | POST | Stripe Checkout Session erstellen |
| `/api/billing-portal` | POST | Stripe Customer Portal |
| `/api/webhooks` | POST | Stripe Webhook Handler |
| `/api/save-lead` | POST | Lead-Erfassung vor Checkout |
| `/api/send-email` | POST | Report-Benachrichtigung per Mail |
| `/api/admin` | GET | Admin-Dashboard Daten |

---

## Warum selbst gehostet?

Kein Vendor-Lock-in. Keine Vercel-Kosten im Scale. Alle Kundendaten bleiben auf eigenem Server — relevant für B2B-Kunden mit eigenen Compliance-Anforderungen. Cloudflare Tunnel übernimmt TLS-Terminierung und DDoS-Schutz ohne einen einzigen offenen Port.

---

## Roadmap

- [ ] `.env.example` erstellen
- [ ] Risk-Engine auf alle 20 Fragen erweitern
- [ ] Sentry Error-Tracking
- [ ] Stripe `invoice.payment_failed` Handler
- [ ] White-Label-Lizenz für Steuerberater und Kanzleien
- [ ] ISMS-Vorlagen-Generator (ISO 27001-Dokumente)

---

> Entwickelt von **[DC INFOSEC](https://dc-infosec.de)** · Deniz Ceylan · IHK-zertifizierter Cybersecurity-Berater · Bochum
