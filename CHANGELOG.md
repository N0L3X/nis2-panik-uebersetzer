# Changelog

Alle relevanten Änderungen am NIS2-Panik-Übersetzer werden hier dokumentiert.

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
