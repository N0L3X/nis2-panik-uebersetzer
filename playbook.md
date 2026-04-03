# Playbook – NIS2-Panik-Übersetzer

## [Rendering] High-Resolution PDF & HTML Export
Kontext: Erzeugung von McKinsey-Style Reports via Server-Side Rendering (Puppeteer).
Lösung:
  Anstelle von `jsPDF` wird die Komponente `ReportView` in einen serverseitigen HTML-String (`Admin/render-pdf/route.ts`) übersetzt. Dieser wird von Puppeteer mit `networkidle0` und `printBackground: true` als A4-PDF gerendert.
  Zusätzlich wird der HTML-String als eigenständiger Export (.html) unterstützt.
  - Getestet: Ja, 2026-04-01

## [Conversion] Tiered Feature Access (Upsell-Flow)
Kontext: Abfangen von Premium-Features (PDF/HTML Export) für Gast-Nutzer.
Lösung:
  Jeder Report speichert ein `tier`-Attribut in `meta.tier`. Bei `FREE` Berichten werden die Export-Buttons in `ReportView.tsx` mit einem `toast.info` Interceptor abgefangen, der den Nutzer zum Pricing-Bereich scrollt.
  ```typescript
  if (report.meta.tier === 'FREE') {
    toast.info("Premium-Feature", { action: { label: "Pakete ansehen", onClick: ... } });
    return;
  }
  ```
  - Getestet: Ja, 2026-04-01

## [Admin] Global Report Management & Marketing Assets
Kontext: Admin-Dashboard zur Einsicht aller Audits und Versand von Mustern.
Lösung:
  Die Seite `/admin/reports?secret=[SECRET]` bietet Zugriff auf alle Datensätze. Jeder Bericht kann als HTML (Vorschau im neuen Tab) oder PDF eingesehen werden. Das Marketing-Modul generiert ein Muster-PDF mit Wasserzeichen auf Basis von `marketing-sample-data.ts`.
  - Getestet: Ja, 2026-04-01

## [Trust] IHK Cybersecurity Advisor Integration
Kontext: Steigerung der Conversion-Rate durch fachliche Autorität (IHK-Status).
Lösung:
  Integration des `ihk-badge.png` (Public-Asset) in Hero, Footer und Report-Header.
  Alle Instanzen sind mit einem `<a>` Tag umschlossen, der zur offiziellen IHK-Kompetenz-Plattform führt.
  Link: `https://badges.ihk-kompetenz.plus/assertion/[ID]`
  - Getestet: Ja, 01.04.2026 (Screenshot-Verifikation erfolgt)
