# Changelog

Alle relevanten Änderungen am NIS2-Panik-Übersetzer werden hier dokumentiert.

## [1.2.2] - 2026-04-04 — Terminologie-Korrektur

### Changed
- **"Compliance-Zertifikat" → "Analyse-Nachweis"**: Der Begriff "Zertifikat" implizierte eine offizielle Konformitätsbescheinigung, die NIS2 als Gesetz nicht kennt. Umbenannt in allen sichtbaren Stellen: Pricing-Page, Report-Tab, PDF-Export-Button, Checkout-Beschreibung, README.
- **"Zertifiziertes Security-Board" → "DC INFOSEC Security-Board"**: Branding entfernte den Eindruck einer akkreditierten Zertifizierungsstelle. Betrifft: E-Mail-Templates, KI-Prompt, PDF-Report-Template, Marketing-Daten.
- Dokument-Header im Analyse-Nachweis: "Dieses Dokument bestätigt, dass" → "Dieses Dokument dokumentiert den Analyse-Stand von" — korrekte Aussage einer Selbstanalyse.

## [1.2.1] - 2026-04-03 — Stripe Billing Portal

### Fixed
- **Stripe Abrechnung verwalten**: Button im Dashboard hatte keinen onClick-Handler — hat nie funktioniert. Neuer `/api/billing-portal` Endpoint erstellt, der Stripe Customer Portal Session generiert und weiterleitet.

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
- **Gemini Model Upgrade**: `gemini-1.5-pro` auf `gemini-2.5-pro` aktualisiert.
- **LLM-Model Tracking**: DB-Feld `llm_model` wird jetzt dynamisch gesetzt (Gemini vs. Fallback) statt hardcoded.

## [1.1.0] - 2026-04-03

### Fixed
- **Stripe Tier-Mismatch**: Checkout und Webhook verwenden jetzt identische Tier-Namen (`Einzel-Report`, `Pro-Flat`, `Enterprise`). Zahlungen werden korrekt dem User-Plan zugeordnet.
- **Score-Normalisierung**: Risiko-Score wird jetzt zuverlässig auf 0-100 normalisiert, unabhängig vom Gemini-Output-Format.
- **History-Reports**: Dashboard lädt jetzt den originalen AI-generierten Report aus Supabase statt den lokalen Fallback zu berechnen.
- **PDF Risiko-Anzeige**: PDF zeigt jetzt alle Risiken (bis 10 pro Seite mit Fortsetzungsseite) statt nur die ersten 7.

### Changed
- **Gemini Model Upgrade**: Von `gemini-1.5-pro` auf `gemini-2.5-pro` aktualisiert — bessere JSON-Ausgabe und tiefere Analyse.
- **NIS2 Measures Shared Library**: `NIS2_CORE_MEASURES` in `src/lib/nis2-measures.ts` extrahiert. Wird von render-pdf und render-html gemeinsam genutzt.

### Security
- `.gitignore` erweitert: Deploy-Archive, Admin-Scripts, Credentials, Binaries und Logs werden nicht mehr getrackt.
- Sensitive Dateien aus Git-History entfernt.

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
