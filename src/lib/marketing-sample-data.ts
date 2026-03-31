import { GeneratedReport } from "./types";

export const marketingSampleReport: GeneratedReport = {
  meta: {
    generiert_am: new Date().toISOString(),
    tool_version: "2.0-Premium-Marketing-Edition",
    betroffenheit: "wichtig",
    branche: "Produktion & Maschinenbau",
    disclaimer: "Dieses Dokument ist ein MUSTERBERICHT zum Zweck der Demonstration. Er basiert auf fiktiven Daten der 'Präzisionswerkzeuge Müller GmbH'."
  },
  is_richtlinie: {
    titel: "Informationssicherheits-Richtlinie für Präzisionswerkzeuge Müller GmbH",
    version: "V1.0 (NIS2-konform)",
    inhalt: `
# 1. Zielsetzung und Geltungsbereich
Diese Richtlinie legt die grundlegenden Anforderungen an die Informationssicherheit für die **Präzisionswerkzeuge Müller GmbH** fest. Ziel ist es, die Verfügbarkeit, Integrität und Vertraulichkeit kritischer Produktionsdaten und geistigen Eigentums zu schützen und die Compliance mit den Vorgaben des §30 BSIG-neu (NIS2-Umsetzungsgesetz) sicherzustellen.

# 2. Risiko-Management-Ansatz
Das Management verpflichtet sich zur Durchführung einer jährlichen Risikoanalyse. Identifizierte Risiken werden in einer zentralen Matrix erfasst und durch technische oder organisatorische Maßnahmen auf ein akzeptables Restmaß reduziert.

# 3. Technische Sicherheitsmaßnahmen
## 3.1 Identitäts- und Zugriffsmanagement
Der Zugriff auf IT-Systeme erfolgt nach dem 'Need-to-Know'-Prinzip. Für Fernzugriffe und administrative Konten ist zwingend eine Multi-Faktor-Authentifizierung (MFA) einzusetzen.

## 3.2 Backup und Wiederherstellung
Alle geschäftskritischen Daten (ERP, CAD, HR) werden täglich verschlüsselt und nach der 3-2-1-Regel gesichert. Mindestens eine Kopie muss offline (Air-Gapped) aufbewahrt werden.

## 3.4 Patch- und Schwachstellenmanagement
Sicherheitsrelevante Updates für Betriebssysteme und Applikationen müssen innerhalb von 14 Tagen nach Veröffentlichung eingespielt werden. Kritische Zero-Day Schwachstellen erfordern eine sofortige Reaktion.

# 4. Melde- und Mitwirkungspflichten
Sicherheitsvorfälle (Incidents) sind unverzüglich dem zuständigen ISB zu melden. Bei signifikanten Störungen erfolgt eine Meldung an das BSI gemäß den gesetzlichen Fristen.`
  },
  risiko_matrix: {
    zusammenfassung: "Die Analyse zeigt eine kritische Abhängigkeit von veralteten Fernwartungszugängen und fehlenden MFA-Verfahren im IT/OT-Übergangsbereich. Während die physische Sicherheit hoch ist, besteht im Bereich der Supply-Chain-Absicherung und der Ransomware-Prävention dringender Handlungsbedarf.",
    gesamt_risiko_score: 68.5,
    risiken: [
      {
        id: "R-01",
        titel: "Fehlende Multi-Faktor-Authentifizierung (MFA)",
        beschreibung: "Administrative Zugänge und VPN-Einwahlen sind lediglich durch einfache Passwörter geschützt. Dies ermöglicht Brute-Force-Angriffe und Account-Übernahmen.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Häufige automatisierte Login-Versuche an externen Schnittstellen detektiert.",
        auswirkung: 5,
        auswirkung_begruendung: "Vollständige Übernahme der Domäne und Verschlüsselung produktionsrelevanter Server durch Ransomware.",
        risikowert: 20,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Maßnahme 1: Risikoanalyse und Sicherheitskonzepte für IT-Systeme.",
        massnahme: "Einführung einer Token-basierten MFA (z.B. FIDO2 oder App-basiert) für alle VPN- und Admin-Zugänge.",
        aufwand: "MITTEL"
      },
      {
        id: "R-02",
        titel: "Unzureichendes Patch-Management (OT-Bereich)",
        beschreibung: "Produktionsrechner in der Fertigung laufen teilweise auf veralteten Betriebssystemen (Windows 7/XP), für die keine Sicherheitsupdates mehr existieren.",
        wahrscheinlichkeit: 3,
        wahrscheinlichkeit_begruendung: "Direkte Netzwerkverbindung zwischen Büro-IT und Fertigung ohne Segmentierung.",
        auswirkung: 4,
        auswirkung_begruendung: "Produktionsausfall bei Infektion durch selbst-reproduzierende Malware (Worms).",
        risikowert: 12,
        kategorie: "HOCH",
        paragraph_30_bezug: "Maßnahme 2: Bewältigung von Sicherheitsvorfällen und Betriebskontinuität.",
        massnahme: "Netzwerksegmentierung (VLANs) und Implementierung eines OT-spezifischen Monitoring-Tools.",
        aufwand: "HOCH"
      }
    ]
  },
  todo_liste: {
    sofort: [
      {
        prioritaet: "SOFORT",
        massnahme: "Erstellung eines Incident Response Plans (Notfallhandbuch)",
        zeitaufwand: "2 Tage",
        selbst_machbar: "ja",
        kosten: "0 € (Personalkosten)",
        bezug_risiko_ids: ["R-02"]
      }
    ],
    bald: [
      {
        prioritaet: "BALD",
        massnahme: "Rollout Microsoft Authenticator für VPN-Zugänge",
        zeitaufwand: "1 Woche",
        selbst_machbar: "mit_anleitung",
        kosten: "Gering (Lizenzgebühren)",
        bezug_risiko_ids: ["R-01"]
      }
    ],
    mittelfristig: [
      {
        prioritaet: "MITTELFRISTIG",
        massnahme: "Audit der Zuliefererkette (Supplier Risk Assessment)",
        zeitaufwand: "4 Wochen",
        selbst_machbar: "extern",
        kosten: "Mittel",
        bezug_risiko_ids: ["R-02"]
      }
    ]
  },
  nis2_check: {
    erfuellt: 2,
    teilweise: 3,
    nicht_erfuellt: 5,
    massnahmen: [
      {
        nr: 1,
        titel: "Risikoanalyse und Sicherheit",
        status: "TEILWEISE",
        begruendung: "Es existiert ein technisches Inventar, aber keine systemale Risikoanalyse.",
        gap: "Formelles Verfahren zur Risikobewertung fehlt.",
        quick_fix: "Start eines zentralen Risikoregisters (Excel/Tool)."
      },
      {
        nr: 2,
        titel: "Bewältigung von Vorfällen",
        status: "NICHT_ERFÜLLT",
        begruendung: "Keine definierten Prozesse für die Meldung an Behörden.",
        gap: "Unkenntnis über gesetzliche Meldefristen (§32 BSIG).",
        quick_fix: "Registrierung beim BSI/UP-KRITIS Portal."
      }
    ]
  },
  auditor_brief: {
    inhalt: `Sehr geehrte Geschäftsführung der Müller GmbH,

die NIS2-Richtlinie stellt Ihr Unternehmen vor signifikante neue Anforderungen. Unsere Untersuchung hat gezeigt, dass Sie im Bereich der physischen Sicherheit gut aufgestellt sind. Die **digitale Flanke** ist jedoch offen, insbesondere durch die mangelnde Zwei-Faktor-Absicherung und die Vermischung von Office- und Produktionsnetzwerken.

Gemäß §30 BSIG-neu sind Sie als Geschäftsführung nun **persönlich haftbar** für die Einhaltung dieser Sicherheitsmaßnahmen. Wir empfehlen, die Umsetzung der MFA-Lösung und die Einführung eines Incident-Management-Prozesses als Top-Priorität für das laufende Quartal zu setzen.

Dieser Bericht wurde vom **Zertifizierten Security-Board** unter fachlicher Aufsicht eines IHK zertifizierten Advisors erstellt.`
  }
};
