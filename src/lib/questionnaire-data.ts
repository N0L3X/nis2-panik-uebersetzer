import { Question, FollowupQuestion, QuestionOption } from "./types";

// ═══════════════════════════════════════════════════
// Quick-Check Fragen (Betroffenheits-Erkennung)
// ═══════════════════════════════════════════════════

export const BRANCHEN_OPTIONS: QuestionOption[] = [
  { value: "it_tk", label: "IT- / TK-Dienstleister" },
  { value: "produktion", label: "Produzierendes Gewerbe / Maschinenbau" },
  { value: "handwerk", label: "Handwerk (Elektro, SHK, Metallbau…)" },
  { value: "logistik", label: "Logistik / Transport" },
  { value: "gesundheit", label: "Gesundheitswesen (Praxis, Labor, Pflegedienst)" },
  { value: "kanzlei", label: "Kanzlei / Steuerberatung / Wirtschaftsprüfung" },
  { value: "energie", label: "Energie / Wasser / Abfall" },
  { value: "lebensmittel", label: "Lebensmittel" },
  { value: "sonstiges", label: "Sonstiges" },
];

export const MITARBEITER_OPTIONS: QuestionOption[] = [
  { value: "<10", label: "Unter 10" },
  { value: "10-49", label: "10 – 49" },
  { value: "50-149", label: "50 – 149" },
  { value: "150-249", label: "150 – 249" },
  { value: ">=250", label: "250 oder mehr" },
];

export const UMSATZ_OPTIONS: QuestionOption[] = [
  { value: "<2mio", label: "Unter 2 Mio. €" },
  { value: "2-10mio", label: "2 – 10 Mio. €" },
  { value: "10-50mio", label: "10 – 50 Mio. €" },
  { value: ">50mio", label: "Über 50 Mio. €" },
];

export const ZULIEFERER_OPTIONS: QuestionOption[] = [
  { value: "ja_direkt", label: "Ja, direkt" },
  { value: "ja_indirekt", label: "Ja, indirekt (z.B. über einen Zwischenlieferanten)" },
  { value: "nein", label: "Nein" },
  { value: "weiss_nicht", label: "Weiß ich nicht" },
];

export const ISB_OPTIONS: QuestionOption[] = [
  { value: "isb_isms", label: "Ja, ISB bestellt und ISMS vorhanden" },
  { value: "isb_kein_isms", label: "Ja, ISB bestellt, aber kein formales ISMS" },
  { value: "nein", label: "Nein, beides nicht" },
  { value: "dsb_reicht", label: "Wir haben einen externen Datenschutzbeauftragten – reicht das?" },
];

// ═══════════════════════════════════════════════════
// Hauptfragebogen (20 Fragen, 5 Cluster)
// ═══════════════════════════════════════════════════

export const QUESTIONS: Question[] = [
  // ── Cluster A: Zugang & Identitäten ──
  {
    id: "F1",
    cluster: "A",
    clusterLabel: "Zugang & Identitäten",
    clusterIcon: "🔐",
    text: "Wie verwalten Ihre Mitarbeiter ihre Passwörter?",
    type: "multi",
    options: [
      { value: "passwort_manager", label: "Passwort-Manager (z.B. KeePass, 1Password)" },
      { value: "browser", label: "Browser speichert sie" },
      { value: "excel", label: "Excel-Liste / Notizbuch" },
      { value: "merken", label: "Jeder merkt sich seine selbst" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
    ],
    paragraph30: "Nr. 9",
  },
  {
    id: "F2",
    cluster: "A",
    clusterLabel: "Zugang & Identitäten",
    clusterIcon: "🔐",
    text: "Nutzen Sie Zwei-Faktor-Authentifizierung (2FA) für kritische Systeme?",
    helpText: "2FA bedeutet: Neben dem Passwort brauchen Sie noch einen zweiten Code (z.B. per App oder SMS).",
    type: "single",
    options: [
      { value: "ueberall", label: "Ja, überall" },
      { value: "email_cloud", label: "Ja, für E-Mail und Cloud" },
      { value: "nur_banking", label: "Nur für Banking" },
      { value: "nein", label: "Nein" },
      { value: "was_ist_das", label: "Was ist das?" },
    ],
    branching: [
      {
        triggerValue: "was_ist_das",
        action: "show_followup",
        followupQuestionId: "F2a",
        hint: "2FA ist ein zweiter Sicherheitsfaktor beim Login – wie ein zusätzlicher Schlüssel neben Ihrem Passwort.",
      },
    ],
    paragraph30: "Nr. 10",
  },
  {
    id: "F3",
    cluster: "A",
    clusterLabel: "Zugang & Identitäten",
    clusterIcon: "🔐",
    text: "Wer hat Admin-Zugriff auf Ihre Server, Cloud-Dienste oder NAS?",
    type: "multi",
    options: [
      { value: "geschaeftsfuehrung", label: "Geschäftsführung" },
      { value: "it_abteilung", label: "IT-Abteilung / IT-Dienstleister" },
      { value: "jeder", label: "Jeder Mitarbeiter" },
      { value: "externer", label: "Ein externer Dienstleister" },
      { value: "weiss_nicht", label: "Weiß ich nicht genau" },
    ],
    paragraph30: "Nr. 9",
  },
  {
    id: "F4",
    cluster: "A",
    clusterLabel: "Zugang & Identitäten",
    clusterIcon: "🔐",
    text: "Gibt es einen dokumentierten Prozess, wenn ein Mitarbeiter das Unternehmen verlässt?",
    helpText: "Zugänge sperren, Geräte einziehen, E-Mail-Weiterleitung einrichten etc.",
    type: "single",
    options: [
      { value: "ja_checkliste", label: "Ja, Checkliste vorhanden" },
      { value: "informell", label: "Machen wir, aber ohne feste Checkliste" },
      { value: "nein", label: "Nicht wirklich" },
    ],
    paragraph30: "Nr. 9",
  },

  // ── Cluster B: Backup & Wiederherstellung ──
  {
    id: "F5",
    cluster: "B",
    clusterLabel: "Backup & Wiederherstellung",
    clusterIcon: "💾",
    text: "Haben Sie regelmäßige Backups Ihrer wichtigsten Daten?",
    type: "single",
    options: [
      { value: "automatisch", label: "Ja, automatisch (täglich/wöchentlich)" },
      { value: "manuell", label: "Ja, aber manuell" },
      { value: "teilweise", label: "Teilweise" },
      { value: "nein", label: "Nein" },
    ],
    branching: [
      {
        triggerValue: "nein",
        action: "show_hint",
        hint: "⚠️ Ohne Backup ist Ihr Unternehmen bei einem Ransomware-Angriff de facto handlungsunfähig. Wir nehmen das als kritisches Risiko Nr. 1 auf.",
        skipQuestionIds: ["F6", "F7"],
      },
    ],
    brancheOverrides: {
      handwerk: { hint: "Auch Aufmaße, Kalkulationen und Kundenadressen sind geschäftskritisch." },
    },
    paragraph30: "Nr. 3",
  },
  {
    id: "F6",
    cluster: "B",
    clusterLabel: "Backup & Wiederherstellung",
    clusterIcon: "💾",
    text: "Wo liegen Ihre Backups?",
    type: "multi",
    options: [
      { value: "server_gleich", label: "Auf einem zweiten Server im selben Gebäude" },
      { value: "externe_festplatte", label: "Externe Festplatte" },
      { value: "cloud", label: "Cloud (z.B. Azure, AWS, Hetzner)" },
      { value: "it_dienstleister", label: "Bei unserem IT-Dienstleister" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
    ],
    paragraph30: "Nr. 3",
  },
  {
    id: "F7",
    cluster: "B",
    clusterLabel: "Backup & Wiederherstellung",
    clusterIcon: "💾",
    text: "Haben Sie schon einmal getestet, ob ein Backup-Restore wirklich funktioniert?",
    type: "single",
    options: [
      { value: "ja_12m", label: "Ja, innerhalb der letzten 12 Monate" },
      { value: "ja_laenger", label: "Ja, aber länger her" },
      { value: "nein", label: "Nein, noch nie" },
    ],
    paragraph30: "Nr. 3, Nr. 6",
  },

  // ── Cluster C: Vorfallmanagement & Meldepflichten ──
  {
    id: "F8",
    cluster: "C",
    clusterLabel: "Vorfallmanagement",
    clusterIcon: "🚨",
    text: "Hat Ihr Unternehmen einen Plan, was bei einem IT-Sicherheitsvorfall passiert?",
    helpText: "z.B. bei Ransomware, Datenleck, gehacktem E-Mail-Konto",
    type: "single",
    options: [
      { value: "ja_dokumentiert", label: "Ja, schriftlich dokumentiert" },
      { value: "ja_kopf", label: "Ja, im Kopf, aber nicht aufgeschrieben" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 2",
  },
  {
    id: "F9",
    cluster: "C",
    clusterLabel: "Vorfallmanagement",
    clusterIcon: "🚨",
    text: "Wissen Sie, dass Sie nach NIS2 bestimmte Vorfälle innerhalb von 24 Stunden ans BSI melden müssen?",
    type: "single",
    options: [
      { value: "ja_fristen", label: "Ja, kenne die Fristen" },
      { value: "gehoert", label: "Davon habe ich gehört" },
      { value: "neu", label: "Das ist mir neu" },
    ],
    branching: [
      {
        triggerValue: "neu",
        action: "show_hint",
        hint: "Nach dem NIS2-Umsetzungsgesetz müssen erhebliche Sicherheitsvorfälle innerhalb von 24h (Erstmeldung), 72h (Update) und 1 Monat (Abschlussbericht) an das BSI gemeldet werden.",
      },
    ],
    paragraph30: "Nr. 2",
  },
  {
    id: "F10",
    cluster: "C",
    clusterLabel: "Vorfallmanagement",
    clusterIcon: "🚨",
    text: "Hat schon einmal jemand in Ihrem Unternehmen eine verdächtige E-Mail geöffnet oder einen Phishing-Link geklickt?",
    type: "single",
    options: [
      { value: "vorfall", label: "Ja, es gab einen tatsächlichen Vorfall" },
      { value: "ja_ohne_schaden", label: "Ja, aber ohne Schaden" },
      { value: "nein", label: "Nicht dass ich wüsste" },
      { value: "keine_schulung", label: "Wir haben keine Schulung dazu gemacht" },
    ],
    branching: [
      {
        triggerValue: "vorfall",
        action: "show_followup",
        followupQuestionId: "F10a",
      },
    ],
    paragraph30: "Nr. 2, Nr. 7",
  },

  // ── Cluster D: Lieferketten & Dienstleister ──
  {
    id: "F11",
    cluster: "D",
    clusterLabel: "Lieferkette & Dienstleister",
    clusterIcon: "🔗",
    text: "Welche externen IT-Dienstleister nutzen Sie?",
    type: "multi",
    options: [
      { value: "msp", label: "Managed Service Provider (MSP)" },
      { value: "cloud", label: "Cloud-Anbieter (Microsoft 365, Google Workspace…)" },
      { value: "webhosting", label: "Webhosting-Anbieter" },
      { value: "keinen", label: "Keinen" },
    ],
    brancheOverrides: {
      it_tk: { hidden: true },
    },
    paragraph30: "Nr. 4",
  },
  {
    id: "F12",
    cluster: "D",
    clusterLabel: "Lieferkette & Dienstleister",
    clusterIcon: "🔗",
    text: "Haben Sie mit Ihren IT-Dienstleistern Verträge mit Sicherheitsanforderungen?",
    helpText: "z.B. Sicherheitsvereinbarung (SVV), SLA mit Reaktionszeiten, oder nur ein Standard-AVV?",
    type: "single",
    options: [
      { value: "ja_sla", label: "Ja, inkl. spezifischer Sicherheitsvereinbarung (SVV) / Notfall-SLAs" },
      { value: "nur_avv", label: "Ja, aber nur Standard-Datenschutz-AVV" },
      { value: "keine_ahnung", label: "Keine Ahnung, was im Vertrag steht" },
      { value: "kein_vertrag", label: "Kein schriftlicher Vertrag" },
    ],
    branching: [
      {
        triggerValue: ["kein_vertrag", "nur_avv"],
        action: "show_hint",
        hint: "⚠️ Ein Standard-AVV reicht für NIS2 in der Regel nicht aus. Es braucht Vereinbarungen zur Lieferkettensicherheit und Vorfall-Meldung (SVV).",
      },
    ],
    paragraph30: "Nr. 4",
  },
  {
    id: "F13",
    cluster: "D",
    clusterLabel: "Lieferkette & Dienstleister",
    clusterIcon: "🔗",
    text: "Haben Lieferanten oder Partner Zugriff auf Ihre Systeme oder Daten?",
    type: "single",
    options: [
      { value: "vpn", label: "Ja, per VPN oder Remote-Zugang" },
      { value: "email_cloud", label: "Ja, sie bekommen Daten per E-Mail/Cloud-Share" },
      { value: "nein", label: "Nein" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
    ],
    brancheOverrides: {
      kanzlei: { hint: "Mandantendaten unterliegen dem Berufsgeheimnis – NIS2 UND §203 StGB." },
      logistik: {
        replaceText: "Haben Spediteure, Frachtführer oder Partner Zugriff auf Ihre Dispositions- oder Tracking-Systeme?",
        hint: "Prüfen Sie hier auch Ihre AEO-Zertifizierung (Zugelassener Wirtschaftsbeteiligter) auf Überschneidungen."
      },
    },
    paragraph30: "Nr. 4",
  },

  // ── Cluster E: Organisation & Awareness ──
  {
    id: "F14",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Gibt es in Ihrem Unternehmen dokumentierte IT-Sicherheitsregeln?",
    helpText: `z.B. \u201eKeine privaten USB-Sticks\u201c, \u201eBildschirmsperre nach 5 Min.\u201c`,
    type: "single",
    options: [
      { value: "ja_schriftlich", label: "Ja, schriftlich für alle Mitarbeiter" },
      { value: "muendlich", label: "Mündliche Absprachen" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 1",
  },
  {
    id: "F15",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Wurden Ihre Mitarbeiter in den letzten 12 Monaten zum Thema IT-Sicherheit geschult?",
    type: "single",
    options: [
      { value: "ja_formal", label: "Ja, formale Schulung" },
      { value: "ja_informell", label: "Ja, informell (z.B. kurzes Meeting)" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 7",
  },
  {
    id: "F16",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Werden Ihre Systeme regelmäßig mit Sicherheitsupdates versorgt?",
    type: "single",
    options: [
      { value: "automatisch", label: "Ja, automatisch" },
      { value: "manuell", label: "Ja, aber manuell und unregelmäßig" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 5",
  },
  {
    id: "F17",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Nutzen Sie Verschlüsselung für sensible Daten?",
    helpText: "z.B. Festplattenverschlüsselung, verschlüsselte E-Mails, VPN",
    type: "multi",
    options: [
      { value: "festplatte", label: "Festplattenverschlüsselung (BitLocker etc.)" },
      { value: "email", label: "Verschlüsselte E-Mails (S/MIME, PGP)" },
      { value: "vpn", label: "VPN für Remote-Zugriff" },
      { value: "cloud", label: "Verschlüsselte Cloud-Speicher" },
      { value: "nichts", label: "Nichts davon" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
    ],
    brancheOverrides: {
      kanzlei: { hint: "E-Mail-Verschlüsselung ist für Mandantenkommunikation besonders wichtig." },
      gesundheit: { hint: "Patientendaten müssen nach § 75a SGB V und DSGVO besonders geschützt (Ende-zu-Ende verschlüsselt) werden." },
    },
    paragraph30: "Nr. 8",
  },
  {
    id: "F18",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Gibt es eine Übersicht aller IT-Systeme und Software in Ihrem Unternehmen?",
    helpText: "Sogenanntes Asset-Inventar: eine Liste aller Computer, Server, Software-Lizenzen etc.",
    type: "single",
    options: [
      { value: "ja_aktuell", label: "Ja, gepflegt und aktuell" },
      { value: "teilweise", label: "Teilweise, aber nicht vollständig" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 9",
  },
  {
    id: "F19",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Wie ist der physische Zugang zu Ihrem Serverraum / NAS / zentraler IT geregelt?",
    type: "single",
    options: [
      { value: "abgeschlossen", label: "Abgeschlossener Raum, Schlüssel nur bei IT/GF" },
      { value: "teilweise", label: "Raum ist abschließbar, aber nicht immer abgeschlossen" },
      { value: "offen", label: "Server steht offen zugänglich" },
      { value: "cloud_only", label: "Wir haben keinen eigenen Server (alles Cloud)" },
    ],
    branching: [
      {
        triggerValue: "cloud_only",
        action: "show_hint",
        hint: "Gut – physische Sicherheit entfällt. Dafür prüfen wir Ihre Cloud-Sicherheit intensiver.",
      },
    ],
    paragraph30: "Nr. 9",
  },
  {
    id: "F20",
    cluster: "E",
    clusterLabel: "Organisation & Awareness",
    clusterIcon: "📋",
    text: "Wer in Ihrem Unternehmen ist verantwortlich, wenn es ein IT-Sicherheitsproblem gibt?",
    helpText: "Tipp: Nach § 38 NIS2UmsuCG ist die Geschäftsleitung zur Billigung und Überwachung verpflichtet.",
    type: "single",
    options: [
      { value: "gf", label: "Geschäftsführung persönlich" },
      { value: "it_leitung", label: "IT-Leitung / Admin" },
      { value: "externer", label: "Externer IT-Dienstleister" },
      { value: "niemand", label: "Niemand konkret benannt" },
    ],
    branching: [
      {
        triggerValue: ["it_leitung", "externer", "niemand"],
        action: "show_hint",
        hint: "⚠️ Achtung: Selbst wenn Sie Aufgaben delegieren, bleibt nach § 38 NIS2UmsuCG die Geschäftsführung in der persönlichen, nicht delegierbaren Pflicht (und Haftung!).",
      },
    ],
    paragraph30: "Nr. 1",
  },
];

// Branchen-spezifische Zusatzfragen
export const BRANCH_EXTRA_QUESTIONS: Record<string, Question> = {
  it_tk_iso: {
    id: "FX_IT_ISO",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "🏢",
    text: "Haben Sie eine ISO 27001 oder SOC2-Zertifizierung?",
    type: "single",
    options: [
      { value: "iso27001", label: "Ja, ISO 27001" },
      { value: "soc2", label: "Ja, SOC 2" },
      { value: "beides", label: "Beide" },
      { value: "geplant", label: "Nein, aber in Planung" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 1, Nr. 6",
  },
  produktion_ot: {
    id: "FX_PROD_OT",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "🏭",
    text: "Haben Sie OT-Systeme (Maschinensteuerungen, SPS), die mit dem Internet verbunden sind?",
    type: "single",
    options: [
      { value: "ja_direkt", label: "Ja, direkt mit dem Internet verbunden" },
      { value: "ja_netzwerk", label: "Ja, im gleichen Netzwerk wie die Büro-IT" },
      { value: "getrennt", label: "Ja, aber in einem getrennten Netzwerk" },
      { value: "nein", label: "Nein / Nicht relevant" },
    ],
    paragraph30: "Nr. 5",
  },
  gesundheit_notfall: {
    id: "FX_GES_NOTFALL",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "🏥",
    text: "Haben Sie einen Notfallplan für den Ausfall Ihrer Praxis- / Pflegesoftware?",
    type: "single",
    options: [
      { value: "ja", label: "Ja, dokumentiert" },
      { value: "teilweise", label: "Teilweise (z.B. Papier-Backup für Rezepte/Touren)" },
      { value: "nein", label: "Nein" },
    ],
    paragraph30: "Nr. 3",
  },
  gesundheit_mobile: {
    id: "FX_GES_MOBILE",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "📱",
    text: "Werden Patientendaten auf mobilen Geräten (Tablets/Handys) beim Hausbesuch verarbeitet?",
    helpText: "Dies gilt auch für die Nutzung privater Geräte (BYOD) durch Mitarbeiter.",
    type: "single",
    options: [
      { value: "ja_verwaltet", label: "Ja, zentral verwaltet und verschlüsselt (MDM)" },
      { value: "ja_unverwaltet", label: "Ja, aber ohne zentrale Kontrolle / Verschlüsselung" },
      { value: "nein", label: "Nein, nur stationäre Erfassung" },
    ],
    paragraph30: "Nr. 8, Nr. 10",
  },
  logistik_tisax: {
    id: "FX_LOG_TISAX",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "🚛",
    text: "Werden von Ihren Kunden (z.B. Automobilhersteller) Sicherheitsnachweise wie TISAX gefordert?",
    type: "single",
    options: [
      { value: "ja_zertifiziert", label: "Ja, wir sind bereits TISAX-zertifiziert" },
      { value: "ja_gefordert", label: "Ja, wird gefordert, aber noch nicht umgesetzt" },
      { value: "nein", label: "Nein, bisher nicht" },
    ],
    paragraph30: "Nr. 4, Nr. 6",
  },
  logistik_telematik: {
    id: "FX_LOG_TELEMATIK",
    cluster: "X",
    clusterLabel: "Branchenspezifisch",
    clusterIcon: "🛰️",
    text: "Wie sind Ihre Telematik-Systeme (LKW-Ortung, Tourenplanung) abgesichert?",
    type: "multi",
    options: [
      { value: "gehaertet", label: "Gehärtete Systeme, Zugriff nur über VPN" },
      { value: "standard", label: "Standard-Cloud-Zugang mit 2FA" },
      { value: "offen", label: "Passwortgeschützt, aber ohne 2FA" },
      { value: "weiss_nicht", label: "Weiß ich nicht" },
    ],
    paragraph30: "Nr. 5, Nr. 10",
  },
};

// Followup-Fragen
export const FOLLOWUP_QUESTIONS: Record<string, FollowupQuestion> = {
  F2a: {
    id: "F2a",
    parentId: "F2",
    text: "Möchten Sie, dass wir 2FA als Sofortmaßnahme in Ihren Report aufnehmen?",
    type: "single",
    options: [
      { value: "ja", label: "Ja, bitte" },
      { value: "nein", label: "Nein, erstmal nicht" },
    ],
  },
  F10a: {
    id: "F10a",
    parentId: "F10",
    text: "Was ist passiert und wie haben Sie reagiert?",
    type: "text",
    maxLength: 500,
  },
};

// ═══════════════════════════════════════════════════
// Helper: Fragen für Branche filtern
// ═══════════════════════════════════════════════════

export function getQuestionsForBranche(branche: string): Question[] {
  const filtered = QUESTIONS.filter((q) => {
    const override = q.brancheOverrides?.[branche as keyof typeof q.brancheOverrides];
    if (override && "hidden" in override && override.hidden) return false;
    return true;
  });

  // Branchenspezifische Zusatzfragen einfügen
  if (branche === "it_tk") {
    filtered.push(BRANCH_EXTRA_QUESTIONS.it_tk_iso);
  }
  if (branche === "produktion") {
    filtered.push(BRANCH_EXTRA_QUESTIONS.produktion_ot);
  }
  if (branche === "gesundheit") {
    filtered.push(BRANCH_EXTRA_QUESTIONS.gesundheit_notfall);
    filtered.push(BRANCH_EXTRA_QUESTIONS.gesundheit_mobile);
  }
  if (branche === "logistik") {
    filtered.push(BRANCH_EXTRA_QUESTIONS.logistik_tisax);
    filtered.push(BRANCH_EXTRA_QUESTIONS.logistik_telematik);
  }

  return filtered;
}
