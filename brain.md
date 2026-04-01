# Letzte Aktualisierung: 2026-04-01 17:15
# Active Task: Dozenten-Feedback implementieren (UI/UX, NIS2-Report & Prompt Anpassungen)

## Scope:
- Landing Page (Leadgen Erklärung)
- Fragebogen UI (Scroll-Verhalten, F-IDs versteckt)
- Questionnaire Branching (SVV/AVV, GF-Haftung)
- Report Header & Tabs (Dynamisches Badge, §32, §38, 5x5 Grid)
- Prompt Engineering (`nis2_check.massnahmen` exakt 10 Punkte)

## Status & Findings:
- [UI/UX] Jump-Scrolling in `fragebogen.tsx` per `window.scrollTo` behoben. F-IDs durch "Frage X" ersetzt.
- [UI/UX] Lead-Erklärung auf `landing-hero.tsx` hinzugefügt.
- [LOGIC] F12 (SVV-Spezifizierung) und F20 (§38 GF-Haftung Warnung) angepasst.
- [REPORT] Dynamisches Header-Badge in `report-view.tsx` implementiert (färbt sich rot/gelb/grün je nach `nicht_erfuellt` Count).
- [REPORT] Neue Tabs für "§32 Meldepflichten" und "§38 GF-Haftung" integriert.
- [REPORT] 5x5 CSS Grid Heatmap für Risiken umgesetzt. Interner Markdown-Parser für den "Auditor Brief" hinzugefügt.
- [PROMPT] `PROMPT_NIS2_CHECK` zwingt die KI jetzt exakt die 10 Items aus §30 BSIG zurückzugeben.
- [FIX] TypeScript-Fehler in `marketing-sample-data.ts` (EXISTENZIELL -> KRITISCH) behoben. `npm run build` erfolgreich.

## Nächster Schritt:
- Finalen Review durch den User abwarten.
- Das Projekt befindet sich derzeit auf Branch `feature/lecturer-feedback` und der lokale Dev-Server rennt.
