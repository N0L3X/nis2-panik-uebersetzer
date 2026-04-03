import { GeneratedReport, QuickCheckAnswers, Betroffenheit, RiskEntry, TodoEntry, NIS2Check } from "./types";

/**
 * Der Risk-Engine Prozess:
 * 1. Analyse der QuickCheck-Antworten (Branche, Mitarbeiter, Umsatz)
 * 2. Analyse der 20 Detail-Fragen (Cluster A-F)
 * 3. Mapping von "gefährlichen" Antworten auf konkrete NIS2-Risiken
 * 4. Generierung von To-Dos und Auditor-Briefing
 */

export function calculateRealRiskReport(
  quickCheck: QuickCheckAnswers,
  betroffenheit: Betroffenheit,
  answers: Record<string, any>
): GeneratedReport {
  const risks: RiskEntry[] = [];
  const todos_sofort: TodoEntry[] = [];
  const todos_bald: TodoEntry[] = [];
  const todos_strategisch: TodoEntry[] = [];
  const massnahmen30: NIS2Check[] = [];

  // --- HILFSFUNKTIONEN ---
  const addRisk = (
    id: string, 
    title: string, 
    desc: string, 
    prob: number, 
    prob_desc: string,
    impact: number, 
    impact_desc: string,
    category: "NIEDRIG" | "MITTEL" | "HOCH" | "KRITISCH", 
    measure: string, 
    paragraph: string, 
    effort: "GERING" | "MITTEL" | "HOCH"
  ) => {
    risks.push({
      id,
      titel: title,
      beschreibung: desc,
      wahrscheinlichkeit: prob,
      wahrscheinlichkeit_begruendung: prob_desc,
      auswirkung: impact,
      auswirkung_begruendung: impact_desc,
      risikowert: prob * impact,
      kategorie: category,
      massnahme: measure,
      paragraph_30_bezug: paragraph,
      aufwand: effort
    });
  };

  const addItem = (prio: "SOFORT" | "BALD" | "MITTELFRISTIG", measure: string, effort: string, cost: string, ids: string[]) => {
    const entry: TodoEntry = {
      prioritaet: prio,
      massnahme: measure,
      zeitaufwand: effort,
      selbst_machbar: "mit_anleitung",
      kosten: cost,
      bezug_risiko_ids: ids
    };
    if (prio === "SOFORT") todos_sofort.push(entry);
    else if (prio === "BALD") todos_bald.push(entry);
    else todos_strategisch.push(entry);
  };

  // --- CLUSTER A: ZUGANG & IDENTITÄTEN (F1-F4) ---
  if (answers.F1 && (answers.F1.includes("merken") || answers.F1.includes("excel") || answers.F1 === "garnicht")) {
    addRisk("R1", "Unsichere Passwort-Verwaltung", "Mitarbeiter nutzen unsichere Methoden oder keine systematische Verwaltung.", 4, "Hohe Wahrscheinlichkeit durch menschliche Fehler.", 4, "Hoher Schaden bei Kompromittierung.", "HOCH", "Zentralen Passwort-Manager einführen.", "§30 Nr. 9", "MITTEL");
    addItem("SOFORT", "Unternehmensweiten Passwort-Manager (z.B. Bitwarden/1Password) einführen.", "2 Tage", "Gering", ["R1"]);
  }

  if (answers.F2 === "nein" || answers.F2 === "teilweise") {
    addRisk("R2", "Lückenhafte Multi-Faktor-Authentifizierung", "Kritische Systeme sind nur durch Passwörter geschützt. Verstoß gegen NIS2 §30 Nr. 10.", 5, "Angreifer können Passwörter leicht durch Phishing erlangen.", 5, "Ermöglicht Vollzugriff auf Infrastruktur.", "KRITISCH", "Erzwingen von MFA für alle Remote-Zugänge.", "§30 Nr. 10", "HOCH");
    addItem("SOFORT", "MFA für M365/Google, VPN und Admin-Panels erzwingen.", "1 Tag", "Gering", ["R2"]);
  }

  if (answers.F4 === "nein") {
    addRisk("R3", "Fehlendes Offboarding-Protokoll", "Ausgeschiedene Mitarbeiter behalten Zugriff auf Firmendaten.", 3, "Tritt bei jedem Personalwechsel potenziell auf.", 4, "Risiko durch Innentäter oder Datenexfiltration.", "HOCH", "Automatisierter Offboarding-Prozess für IT-Zugänge.", "§30 Nr. 9", "MITTEL");
    addItem("BALD", "Standardisiertes IT-Offboarding (Checkliste) einführen.", "3 Tage", "Keine", ["R3"]);
  }

  // --- CLUSTER B: BACKUP & KONTINUITÄT (F5-F7) ---
  if (answers.F5 === "nein" || answers.F5 === "teilweise") {
    addRisk("R4", "Ungenügende Datensicherung (Backup)", "Keine oder nur lückenhafte Backups vorhanden.", 5, "Datenverlust ist bei Cyberangriffen fast immer das Fernziel.", 5, "Existenzbedrohend bei Ransomware.", "KRITISCH", "3-2-1 Backup-Strategie mit Immutable Backups.", "§30 Nr. 3", "HOCH");
    addItem("SOFORT", "Tägliches, physikalisch getrenntes Backup kritischer Daten einrichten.", "5 Tage", "Mittel", ["R4"]);
  }

  if (answers.F7 === "nein") {
    addRisk("R5", "Fehlendes Notfall-Handbuch", "Keine definierten Prozesse für den IT-Ausfall.", 2, "Relevant im Ernstfall.", 5, "Verlängert die Wiederherstellungszeit massiv.", "HOCH", "Erstellung eines Business Continuity Plans (BCP).", "§30 Nr. 3", "MITTEL");
    addItem("MITTELFRISTIG", "Notfallhandbuch mit Kontaktlisten und Wiederherstellungsschritten erstellen.", "7 Tage", "Keine", ["R5"]);
  }

  // --- CLUSTER C: RISIKOANALYSE & PROZESSE (F8-F11) ---
  if (answers.F8 === "nein") {
    addRisk("R6", "Fehlende Risikoanalyse", "Gefahren werden nicht systematisch bewertet. Verstoß gegen Kernpflicht NIS2.", 4, "Ohne Analyse werden Schwachstellen übersehen.", 4, "Ineffektive Investitionen in Sicherheit.", "HOCH", "Durchführung einer jährlichen Risikoanalyse.", "§30 Nr. 1", "HOCH");
    addItem("BALD", "Workshop zur Identifikation der wichtigsten Firmen-Assets durchführen.", "3 Tage", "Gering", ["R6"]);
  }

  if (answers.F10 === "nein") {
    addRisk("R7", "Fehlendes Patch-Management", "Sicherheitslücken werden nicht zeitnah geschlossen.", 4, "Exploits für bekannte Lücken sind weit verbreitet.", 4, "Einfachstes Einfallstor für Malware.", "HOCH", "Automatisierte Update-Prozesse etablieren.", "§30 Nr. 5", "MITTEL");
    addItem("SOFORT", "Patch-Management-Richtlinie und Monitoring für Server/Clients.", "2 Tage", "Keine", ["R7"]);
  }

  // --- CLUSTER D: LIEFERKETTE (F12-F14) ---
  if (answers.F12 === "nein") {
    addRisk("R8", "Ungeprüfte Lieferanten-Sicherheit", "Dienstleister haben Zugriff auf Systeme ohne Sicherheitsprüfung.", 3, "Risiko steigt mit Anzahl der Dienstleister.", 4, "Supply-Chain-Attacken (z.B. Kaseya, SolarWinds).", "MITTEL", "Sicherheits-Assessments für Kern-Lieferanten.", "§30 Nr. 4", "HOCH");
    addItem("MITTELFRISTIG", "Sicherheitsfragebogen für IT-Dienstleister entwickeln.", "5 Tage", "Keine", ["R8"]);
  }

  // --- CLUSTER E: AWARENESS (F15-F17) ---
  if (answers.F15 === "nein" || answers.F15 === "selten") {
    addRisk("R9", "Mangelnde Mitarbeiter-Awareness", "Mitarbeiter sind nicht auf Phishing oder Social Engineering vorbereitet.", 5, "Mensch ist das häufigste Einfallstor.", 3, "Hohe Wahrscheinlichkeit von erfolgreichem Phishing.", "HOCH", "Regelmäßige Security Awareness Trainings.", "§30 Nr. 2", "MITTEL");
    addItem("BALD", "Online-Awareness-Kurs für alle Mitarbeiter verpflichtend machen.", "2 Tage", "Gering", ["R9"]);
  }

  // --- §30 CHECK (NIS2-Konformität) ---
  const checkPara = (nr: number, titel: string, status: "ERFÜLLT" | "TEILWEISE" | "NICHT_ERFÜLLT", begrundung: string, gap?: string, fix?: string) => {
    massnahmen30.push({ nr, titel, status, begruendung: begrundung, gap: gap || null, quick_fix: fix || null });
  };

  // §30 Absatz 2 Mapping
  checkPara(1, "Konzepte für Risikoanalyse", answers.F8 === "ja_regelmaessig" ? "ERFÜLLT" : (answers.F8 === "ja_einmalig" ? "TEILWEISE" : "NICHT_ERFÜLLT"), "Regelmäßige Bewertung der IT-Risiken.", answers.F8 === "nein" ? "Keinerlei Risiko-Inventar vorhanden." : "Analyse veraltet.", "Jährlichen Risiko-Review-Termin fixieren.");
  checkPara(2, "Bewältigung von Vorfällen", answers.F11 === "ja_digital" ? "ERFÜLLT" : "NICHT_ERFÜLLT", "Prozesse zur Erkennung und Meldung von Angriffen.", answers.F11 === "nein" ? "Keine Meldewege definiert." : undefined, "Meldewege zum BSI/CERT-Bund definieren.");
  checkPara(3, "Business Continuity (Backup)", answers.F5 === "ja_ins_rechenzentrum" && answers.F6 === "ja_regelmaessig" ? "ERFÜLLT" : "TEILWEISE", "Verfügbarkeit der Daten im Katastrophenfall.", answers.F6 !== "ja_regelmaessig" ? "Wiederherstellung wurde nie getestet." : "Backup-Lücken vorhanden.", "Restore-Tests quartalsweise durchführen.");
  checkPara(4, "Sicherheit der Lieferkette", answers.F12 === "ja_standardisiert" ? "ERFÜLLT" : "NICHT_ERFÜLLT", "Überprüfung der IT-Sicherheit bei Zulieferern.", answers.F12 === "nein" ? "Dienstleister werden nicht geprüft." : undefined, "Security-Annex in neue Verträge aufnehmen.");
  checkPara(5, "Netzwerk- & Informationssysteme", answers.F18 === "ja_segmentiert" ? "ERFÜLLT" : "TEILWEISE", "Schutz der Kern-Infrastruktur.", answers.F18 !== "ja_segmentiert" ? "Flaches Netzwerk ohne Trennung." : undefined, "Gast-WLAN und Office-Netz trennen.");
  checkPara(6, "Bewertung der Wirksamkeit", answers.F21 === "ja_regelmaessig" ? "ERFÜLLT" : (answers.F21 === "ja_einmalig" ? "TEILWEISE" : "NICHT_ERFÜLLT"), "Regelmäßige Penetrationstests und Schwachstellenanalysen.", answers.F21 === "nein" ? "Keine Penetrationstests oder Audits durchgeführt." : "Prüfungen nicht regelmäßig.", "Jährliche externe Schwachstellen-Audits beauftragen.");
  checkPara(7, "Cyberhygiene & Schulung", answers.F15 === "ja_regelmaessig" ? "ERFÜLLT" : (answers.F15 === "selten" ? "TEILWEISE" : "NICHT_ERFÜLLT"), "Grundlegende Cyberhygiene-Praktiken und Mitarbeiterschulungen.", answers.F15 === "nein" ? "Keine Security Awareness Trainings vorhanden." : "Schulungen unregelmäßig oder veraltet.", "Verpflichtende Security Awareness Trainings für alle Mitarbeiter einführen.");
  checkPara(8, "Kryptografie & Verschlüsselung", answers.F19 === "ueberall" ? "ERFÜLLT" : "TEILWEISE", "Einsatz von Verschlüsselung zum Schutz der Daten im Ruhezustand und bei der Übertragung.", answers.F19 !== "ueberall" ? "Laptops und/oder Datenübertragung teils unverschlüsselt." : undefined, "Bitlocker/FileVault für alle Endgeräte und TLS 1.3 erzwingen.");
  checkPara(9, "Zugriffskontrolle & Asset-Management", answers.F4 === "ja_automatisiert" ? "ERFÜLLT" : (answers.F4 === "ja_manuell" ? "TEILWEISE" : "NICHT_ERFÜLLT"), "Systematische Verwaltung von Zugriffsrechten und IT-Assets.", answers.F4 === "nein" ? "Kein Offboarding-Prozess und unvollständiges IT-Inventar." : "Prozesse nur teilweise implementiert.", "Automatisiertes Offboarding und Network Discovery einführen.");
  checkPara(10, "Multi-Faktor-Authentifizierung", answers.F2 === "ueberall" ? "ERFÜLLT" : "NICHT_ERFÜLLT", "Sicherer Zugang zu allen wichtigen Systemen.", answers.F2 === "nein" ? "Accounts nur mit Passwort geschützt." : "Lücken bei Legacy-Systemen.", "MFA-Zwang für alle Cloud-Logins.");

  return {
    meta: {
      tool_version: "7.1.0-FullRules",
      generiert_am: new Date().toISOString(),
      betroffenheit: betroffenheit,
      branche: quickCheck.branche,
      disclaimer: "Dieser Bericht stellt eine automatisierte Ersteinschätzung auf Basis Ihrer Angaben dar. Er ersetzt keine rechtliche oder technische Fachberatung durch zertifizierte NIS2-Auditoren."
    },
    is_richtlinie: {
      titel: `IS-Richtlinie: ${quickCheck.firmenname || "Ihr Unternehmen"}`,
      version: "1.0-NIS2-Standard",
      inhalt: `# Informationssicherheits-Richtlinie\n\n## 1. Einleitung\nDiese Richtlinie legt den Grundstein für die Informationssicherheit bei **${quickCheck.firmenname || "Ihrem Unternehmen"}** zur Erfüllung der NIS2-Anforderungen für den Sektor **${quickCheck.branche}**.\n\n## 2. Verantwortlichkeiten\nDie Geschäftsführung trägt die Gesamtverantwortung für die Einhaltung (NIS2-Vorstandshaftung).\n\n## 3. Kernvorgaben\n* **Passwörter:** Nur noch via Passwortmanager.\n* **Zugang:** MFA ist Pflicht für alle externen Zugänge.\n* **Backups:** Es gilt die 3-2-1 Regel.\n\n## 4. Inkrafttreten\nDiese Richtlinie tritt am ${new Date().toLocaleDateString("de-DE")} in Kraft.`
    },
    risiko_matrix: {
      zusammenfassung: risks.length > 5 
        ? "Ihr Unternehmen weist eine kritische Anzahl an ungedeckten Risiken auf. Schnelles Handeln ist erforderlich, um Bußgelder und Ausfälle zu vermeiden."
        : "Ihre IT-Basis-Sicherheit ist solide, weist aber noch punktuelle Lücken in der NIS2-Compliance auf.",
      risiken: risks,
      gesamt_risiko_score: risks.length > 0 ? Math.min(100, (risks.reduce((a, b) => a + b.risikowert, 0) / (risks.length * 25)) * 100) : 5.0
    },
    todo_liste: {
      sofort: todos_sofort,
      bald: todos_bald,
      mittelfristig: todos_strategisch
    },
    nis2_check: {
      erfuellt: massnahmen30.filter(m => m.status === "ERFÜLLT").length,
      teilweise: massnahmen30.filter(m => m.status === "TEILWEISE").length,
      nicht_erfuellt: massnahmen30.filter(m => m.status === "NICHT_ERFÜLLT").length,
      massnahmen: massnahmen30
    },
    auditor_brief: {
      inhalt: `# Internes Auditor-Briefing\n\n**Fokusbereiche für das nächste Audit:**\n\n1. **${risks[0]?.titel || "Allgemeine Härtung"}**: Dies stellt aktuell das größte Risiko dar.\n2. **Compliance**: Aktuell werden ${massnahmen30.filter(m => m.status === "NICHT_ERFÜLLT").length} von 10 Kernpunkten des §30 BSIG-neu nicht erfüllt.\n3. **Empfehlung**: Priorisieren Sie die Implementierung von MFA und Backup-Restore-Tests.`
    }
  };
}
