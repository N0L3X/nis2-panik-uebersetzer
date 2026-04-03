# Letzte Aktualisierung: 2026-04-03
# Active Task: Launch-Readiness Fixes (v1.2.0)

## Branch: fix/launch-blockers (von dev)

## Aufgabenplan (2026-04-03)
1. [DONE] Feature-Branch `fix/launch-blockers` von dev erstellt
2. [DONE] AGB-Seite erstellt (`/agb`) — 9 Paragraphen, SaaS-konform
3. [DONE] Impressum-Platzhalter ersetzt (DC INFOSEC, Bochum)
4. [DONE] Datenschutz-Seite Kontaktdaten aktualisiert
5. [DONE] Admin-Secret Hardcoding entfernt (render-pdf)
6. [DONE] Gemini JSON-Parse Error-Handling + Fallback auf risk-engine
7. [DONE] Gemini Model Upgrade (1.5-pro -> 2.5-pro auf dev)
8. [DONE] Footer AGB-Link aktiviert
9. [DONE] CHANGELOG.md v1.2.0 erstellt
10. [PENDING] Build testen, committen, pushen

## Architektur-Flow
1. User -> LandingHero -> QuickCheck (5 Fragen: Branche, MA, Umsatz, Zulieferer, ISB)
2. QuickCheck -> Betroffenheit (wesentlich/wichtig/lieferkette/nicht_betroffen)
3. Betroffenheit -> Fragebogen (20 Fragen, 5 Cluster: Access, Backup, Incident, Supply, Awareness)
4. Fragebogen -> /api/generate-report (Gemini 2.5 Pro, Fallback: risk-engine.ts)
5. Report -> ReportView (Multi-Tab) + Email-Benachrichtigung
6. Optional: PDF/HTML Export via Puppeteer (/api/admin/render-pdf)

## Key Files
- src/app/page.tsx — Hauptseite, Flow-Steuerung
- src/lib/risk-engine.ts — Fallback wenn AI ausfällt
- src/lib/prompts.ts — System Prompts für Gemini (unused, inline in route)
- src/lib/betroffenheit.ts — NIS2-Kategorisierung
- src/app/api/generate-report/route.ts — AI Report Generation + Fallback
- src/app/api/admin/render-pdf/route.ts — PDF Generation
- src/app/agb/page.tsx — AGB
- src/app/impressum/page.tsx — Impressum
- src/app/datenschutz/page.tsx — Datenschutz

## Noch offen (Post-Launch)
- Cloudflare Tunnel aktivieren
- .env.example erstellen
- Risk-Engine Fallback vervollständigen (9/20 Fragen abgedeckt)
- prompts.ts aufräumen (wird nicht verwendet)
- Error-Tracking (Sentry) einrichten
- invoice.payment_failed Stripe Event implementieren
