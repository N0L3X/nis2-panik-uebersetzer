# Changelog

Alle relevanten Änderungen am NIS2-Panik-Übersetzer werden hier dokumentiert.

## [1.2.0] - 2026-04-03 — Launch-Readiness

### Added
- **AGB-Seite** (`/agb`): Vollständige Allgemeine Geschäftsbedingungen für SaaS-Dienst nach deutschem Recht (§§ 1-9: Geltungsbereich, Leistungsbeschreibung, Tarife, Zahlung, Kündigung, Haftung, Datenschutz, Widerruf, Schlussbestimmungen).
- **Gemini AI Fallback**: Bei Gemini-Fehler (API-Ausfall, JSON-Parse-Error) wird automatisch die lokale Risk-Engine als Fallback genutzt — kein Crash mehr für den User.

### Fixed
- **Impressum**: Platzhalter-Daten (Mustermann, Musterstraße) durch echte Firmendaten ersetzt (DC INFOSEC, Bochum).
- **Datenschutzerklärung**: Verantwortliche Stelle mit korrekten Kontaktdaten aktualisiert.
- **Footer**: AGB-Link aktiviert (war "Bald verfügbar"), Haftungsausschluss-Platzhalter entfernt.

### Security
- **Admin-Secret Hardcoding entfernt**: Fallback-Secret `nis2-admin-bf2e8c9d42` aus `render-pdf/route.ts` entfernt. Admin-Endpoints akzeptieren nur noch `ADMIN_SECRET` aus Environment-Variable.

### Changed
- **Gemini Model Upgrade**: `gemini-1.5-pro` auf `gemini-2.5-pro` aktualisiert (war auf dev-Branch noch nicht gemerged).
- **LLM-Model Tracking**: DB-Feld `llm_model` wird jetzt dynamisch gesetzt (Gemini vs. Fallback) statt hardcoded.

## [1.0.0] - 2026-04-01

### Added
- Enterprise PDF/HTML Audit-Report (11 Seiten, Wasserzeichen, Heatmap)
- NIS2-Betroffenheits-QuickCheck (5 Fragen)
- 20-Fragen Detail-Fragebogen mit Branching-Logik
- Gemini AI Report-Generation mit lokalem Fallback
- Stripe Payment Integration (Einzel-Report, Pro-Flat, Enterprise)
- Supabase Auth + Database
- Email-Benachrichtigungen via STRATO SMTP
- Admin-Panel für Report-Verwaltung
- Datenschutz & Impressum Seiten
