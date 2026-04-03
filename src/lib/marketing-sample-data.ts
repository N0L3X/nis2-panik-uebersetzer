import { GeneratedReport } from "./types";

export const marketingSampleReport: GeneratedReport = {
  meta: {
    generiert_am: new Date().toISOString(),
    tool_version: "3.0-Elite-DeepAudit",
    betroffenheit: "wesentlich",
    branche: "produktion",
    disclaimer: "DIESER MUSTERBERICHT DIENT AUSSCHLIESSLICH ZU DEMONSTRATIONSZWECKEN. ALLE DATEN SIND FIKTIV."
  },
  is_richtlinie: {
    titel: "Zentrale Informationssicherheits-Richtlinie (IS-R) - Version 1.0 (PROTOTYP)",
    version: "2024.1-GOLD",
    inhalt: `
# 1. PRÄAMBEL UND GRUNDWERTE
Informationssicherheit ist bei der **Präzisionsfertigung Müller GmbH** ein integraler Bestandteil der Geschäftsstrategie. Der Schutz von Kunden-Know-How, CAD-Daten und die unterbrechungsfreie Verfügbarkeit der Just-in-Time Lieferketten sind unsere höchste Priorität.

# 2. GESETZLICHE COMPLIANCE (NIS2 / BSIG-NEU)
Die Geschäftsführung erkennt die Anforderungen der EU-Richtlinie 2022/2555 (NIS2) und des §30 BSIG-neu vollumfänglich an. Diese Richtlinie bildet das Fundament für die operative Umsetzung der vorgeschriebenen technischen und organisatorischen Maßnahmen (TOMs).

# 3. GOVERNANCE & VERANTWORTUNG
Das Management übernimmt die Gesamtverantwortung für die Cyber-Resilienz. Ein Information Security Officer (ISO) wird mit weitreichenden Befugnissen ausgestattet, um die Einhaltung dieser Richtlinie zu überwachen.

# 4. OPERATIVE SICHERHEITSKERNBEREICHE

## 4.1 Identitätsmanagement und Multi-Faktor-Authentifizierung (MFA)
Jeglicher Zugriff auf das Unternehmensnetzwerk von außen muss durch ein kryptografisches MFA-Verfahren abgesichert sein. Administrative Konten (Domain-Admin, Cloud-Admin) unterliegen einer verschärften MFA-Pflicht.

## 4.2 Segmentierung der Produktionsumgebung (OT-Security)
Produktionsanlagen und speicherprogrammierbare Steuerungen (SPS) müssen in dedizierten VLANs isoliert sein. Der Datenaustausch mit der Office-IT wird durch restriktive Firewall-Regeln (Stateful Inspection) reglementiert.

## 4.3 Lieferantensicherheit (Supply Chain Risk Management)
Alle kritischen Zulieferer müssen ihre IT-Sicherheitsstandards jährlich nachweisen. Bei Neubeauftragungen ist eine Sicherheitsklausel gem. NIS2-Vorgabe in den Vertrag aufzunehmen.

## 4.4 Incident Response und Krisenmanagement
Es ist ein ständiger Bereitschaftsdienst zu etablieren. Sicherheitsvorfälle müssen innerhalb von 24 Stunden gem. regulatorischen Vorgaben an das BSI gemeldet werden.

# 5. ABSCHLIESSENDE BESTIMMUNGEN
Verstöße gegen diese Richtlinie werden disziplinarisch geahndet. Die Richtlinie wird jährlich oder bei signifikanten Änderungen der Bedrohungslage überprüft.`
  },
  risiko_matrix: {
    zusammenfassung: "Die strategische Analyse der Müller GmbH offenbart eine signifikante Diskrepanz zwischen der physischen Robustheit der Fertigung und der digitalen Verwundbarkeit der Steuerungssysteme. Während die physische Zugangskontrolle exzellent ist (Score < 10), liegt das kumulierte Cyber-Risiko durch fehlende Segmentierung und mangelhafte MFA-Abdeckung im kritischen Bereich (Score > 65). Eine Kompromittierung der Domäne würde derzeit zu einem sofortigen Stillstand aller 24/7 Produktionslinien führen, mit einem geschätzten Tagesschaden von ca. 280.000 EUR.",
    gesamt_risiko_score: 72.4,
    risiken: [
      {
        id: "R-01",
        titel: "Mangelnde Multi-Faktor-Authentifizierung (MFA)",
        beschreibung: "VPN-Zugänge von Mitarbeitern und Dienstleistern sind nur passwortgeschützt. Ein kompromittierter Account ermöglicht lateralen Zugriff auf das gesamte ERP-System.",
        wahrscheinlichkeit: 5,
        wahrscheinlichkeit_begruendung: "Konstante Brute-Force-Wellen an der Firewall protokolliert.",
        auswirkung: 5,
        auswirkung_begruendung: "Vollständige Datenexfiltration und Ransomware-Verschlüsselung.",
        risikowert: 25,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. i NIS2",
        massnahme: "Rollout von Hardware-Tokens (YubiKey) für administrative Konten.",
        aufwand: "MITTEL"
      },
      {
        id: "R-02",
        titel: "Fehlende OT/IT-Segmentierung",
        beschreibung: "Die Fertigungsebene (Shopfloor) ist im gleichen Layer-2 Netz wie die Office-IT. Ein Virus im Büro kann direkt die CNC-Maschinen infizieren.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Vermischung von privaten Geräten im Gäste-WLAN mit Zugriff auf interne Subnetze.",
        auswirkung: 5,
        auswirkung_begruendung: "Physischer Schaden an Maschinen durch Cyber-Angriffe möglich.",
        risikowert: 20,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. c NIS2",
        massnahme: "Implementierung einer DMZ und Mikrosegmentierung.",
        aufwand: "HOCH"
      },
      {
        id: "R-03",
        titel: "Veraltete Patch-Stände auf CAD-Arbeitsplätzen",
        beschreibung: "Konstruktions-Workstations nutzen veraltete Software-Versionen mit bekannten Sicherheitslücken (CVEs).",
        wahrscheinlichkeit: 3,
        wahrscheinlichkeit_begruendung: "Updates werden wegen Inkompatibilitäten mit Spezial-Software unterdrückt.",
        auswirkung: 3,
        auswirkung_begruendung: "Diebstahl von IP (Geistiges Eigentum) durch Targeted Attacks.",
        risikowert: 9,
        kategorie: "HOCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. a NIS2",
        massnahme: "Einführung eines zentralen Patch-Management-Systems (WSUS/SCCM).",
        aufwand: "GERING"
      },
      {
        id: "R-04",
        titel: "Ungeprüfte Supply-Chain-Schnittstellen",
        beschreibung: "Direkte API-Verbindungen zu Logistikpartnern ohne Sicherheitsvalidierung.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Zunahme von Lieferketten-Angriffen (Island Hopping).",
        auswirkung: 4,
        auswirkung_begruendung: "Manipulation von Lieferdaten führt zu Fehlproduktionen.",
        risikowert: 16,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. d NIS2",
        massnahme: "Drittanbieter-Risikomanagement-Prozess etablieren.",
        aufwand: "MITTEL"
      },
      {
        id: "R-05",
        titel: "Mangelnde Awareness der Belegschaft",
        beschreibung: "Mitarbeiter neigen dazu, USB-Sticks unbekannter Herkunft an Firmenlaptops anzuschließen.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Interne Simulation (Phishing) hatte eine Klickrate von 45%.",
        auswirkung: 3,
        auswirkung_begruendung: "Einschleusen von Malware ins Kernnetzwerk.",
        risikowert: 12,
        kategorie: "HOCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. h NIS2",
        massnahme: "Vierteljährliche Security-Awareness-Trainings.",
        aufwand: "GERING"
      },
      {
        id: "R-06",
        titel: "Fehlende Verschlüsselung sensibler Konstruktionsdaten",
        beschreibung: "CAD-Dateien und Fertigungszeichnungen werden unverschlüsselt auf Netzlaufwerken gespeichert und per E-Mail an Kunden versendet.",
        wahrscheinlichkeit: 3,
        wahrscheinlichkeit_begruendung: "Industriespionage in der Automobilbranche ist ein bekanntes Risiko.",
        auswirkung: 4,
        auswirkung_begruendung: "Verlust von geistigem Eigentum und Wettbewerbsvorteilen.",
        risikowert: 12,
        kategorie: "HOCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. e NIS2",
        massnahme: "Einführung von Data-at-Rest- und Data-in-Transit-Verschlüsselung (AES-256).",
        aufwand: "MITTEL"
      },
      {
        id: "R-07",
        titel: "Kein zentrales Logging und Monitoring",
        beschreibung: "Sicherheitsrelevante Ereignisse werden nicht zentral erfasst. Angriffe bleiben unerkannt, bis physische Auswirkungen sichtbar werden.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Ohne SIEM-System ist die mittlere Erkennungszeit (MTTD) auf Wochen geschätzt.",
        auswirkung: 4,
        auswirkung_begruendung: "Langfristige Kompromittierung ohne Erkennung ermöglicht maximale Schadensentfaltung.",
        risikowert: 16,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. b NIS2",
        massnahme: "Aufbau eines zentralen SIEM-Systems mit automatisierter Alarmierung.",
        aufwand: "HOCH"
      },
      {
        id: "R-08",
        titel: "Ungesicherte Fernwartungszugänge für Maschinenlieferanten",
        beschreibung: "Externe Servicetechniker greifen per TeamViewer und dauerhaft offenen VPN-Tunneln auf CNC- und SPS-Steuerungen zu.",
        wahrscheinlichkeit: 4,
        wahrscheinlichkeit_begruendung: "Permanente Zugänge ohne Sitzungsbegrenzung oder Protokollierung aktiv.",
        auswirkung: 5,
        auswirkung_begruendung: "Direkter Zugriff auf Produktionssteuerung kann physische Schäden verursachen.",
        risikowert: 20,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. i NIS2",
        massnahme: "Einführung einer Privileged Access Management (PAM)-Lösung mit Session-Recording.",
        aufwand: "HOCH"
      },
      {
        id: "R-09",
        titel: "Fehlender Business-Continuity-Plan für IT-Ausfall",
        beschreibung: "Es existiert kein dokumentierter Notfallplan für den Ausfall zentraler IT-Systeme (ERP, MES). Manuelle Rückfallprozesse sind nicht definiert.",
        wahrscheinlichkeit: 3,
        wahrscheinlichkeit_begruendung: "Komplexität der IT-Abhängigkeiten steigt, ohne dass Wiederanlaufpläne aktualisiert werden.",
        auswirkung: 5,
        auswirkung_begruendung: "Produktionsstillstand über mehrere Tage bei gleichzeitigem Verlust der Auftragssteuerung.",
        risikowert: 15,
        kategorie: "KRITISCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. c NIS2",
        massnahme: "Erstellung und regelmäßige Übung eines IT-Notfallhandbuchs (BCM).",
        aufwand: "MITTEL"
      },
      {
        id: "R-10",
        titel: "Veraltete Firmware auf SPS- und IoT-Geräten",
        beschreibung: "Speicherprogrammierbare Steuerungen und IoT-Sensoren in der Fertigung laufen mit Firmware-Versionen, die seit über 3 Jahren kein Update erhalten haben.",
        wahrscheinlichkeit: 3,
        wahrscheinlichkeit_begruendung: "Bekannte CVEs für eingesetzte Siemens S7- und Beckhoff-Controller sind öffentlich verfügbar.",
        auswirkung: 4,
        auswirkung_begruendung: "Manipulation von Fertigungsparametern kann zu Qualitätsproblemen und Rückrufaktionen führen.",
        risikowert: 12,
        kategorie: "HOCH",
        paragraph_30_bezug: "Art. 21 Abs. 2 lit. a NIS2",
        massnahme: "Erstellung eines OT-Patch-Kalenders mit geplanten Wartungsfenstern.",
        aufwand: "MITTEL"
      }
    ]
  },
  todo_liste: {
    sofort: [
      {
        prioritaet: "SOFORT",
        massnahme: "Deaktivierung unsicherer Protokolle (SMBv1, RDP ohne NLA) an allen Grenz-Interfaces.",
        zeitaufwand: "4 Stunden",
        selbst_machbar: "ja",
        kosten: "0 €",
        bezug_risiko_ids: ["R-01"]
      },
      {
        prioritaet: "SOFORT",
        massnahme: "Durchführung eines domänenweiten Passwort-Resets für alle privilegierten Nutzer.",
        zeitaufwand: "1 Tag",
        selbst_machbar: "ja",
        kosten: "0 €",
        bezug_risiko_ids: ["R-01"]
      },
      {
        prioritaet: "SOFORT",
        massnahme: "Erstellung eines Backup-Isolation-Plans (Air-Gap Verifizierung).",
        zeitaufwand: "3 Tage",
        selbst_machbar: "ja",
        kosten: "Gering",
        bezug_risiko_ids: ["R-02"]
      }
    ],
    bald: [
      {
        prioritaet: "BALD",
        massnahme: "Ausschreibung und Implementierung eines Endpoint Detection & Response (EDR) Systems.",
        zeitaufwand: "2 Monate",
        selbst_machbar: "extern",
        kosten: "Hoch",
        bezug_risiko_ids: ["R-03", "R-05"]
      },
      {
        prioritaet: "BALD",
        massnahme: "Aufbau eines SOC-Liaison-Dienstes zur Überwachung von Sicherheitsvorfällen 24/7.",
        zeitaufwand: "3 Monate",
        selbst_machbar: "extern",
        kosten: "Hoch",
        bezug_risiko_ids: ["R-04"]
      },
      {
        prioritaet: "BALD",
        massnahme: "Installation von Hardware-Firewalls zwischen IT und OT Netzbereichen.",
        zeitaufwand: "6 Wochen",
        selbst_machbar: "mit_anleitung",
        kosten: "Mittel",
        bezug_risiko_ids: ["R-02"]
      }
    ],
    mittelfristig: [
      {
        prioritaet: "MITTELFRISTIG",
        massnahme: "Vollständige Zertifizierung des Unternehmens nach ISO/IEC 27001:2022.",
        zeitaufwand: "18 Monate",
        selbst_machbar: "extern",
        kosten: "Sehr hoch",
        bezug_risiko_ids: ["R-01", "R-02", "R-03", "R-04", "R-05"]
      },
      {
        prioritaet: "MITTELFRISTIG",
        massnahme: "Entwicklung eines Zero-Trust-Architekturmodells für alle Standorte.",
        zeitaufwand: "24 Monate",
        selbst_machbar: "extern",
        kosten: "Sehr hoch",
        bezug_risiko_ids: ["R-02"]
      }
    ]
  },
  nis2_check: {
    erfuellt: 1,
    teilweise: 4,
    nicht_erfuellt: 5,
    massnahmen: [
      {
        nr: 1,
        titel: "Risikoanalyse und Governance",
        status: "TEILWEISE",
        begruendung: "Erste Analysen wurden durchgeführt, jedoch fehlt ein systemischer Prozess zur kontinuierlichen Überwachung.",
        gap: "Fehlendes ISMS-Rahmenwerk (ISO 27001 Basis).",
        quick_fix: "Einführung eines monatlichen Security-Meetings zur Risikoverfolgung."
      },
      {
        nr: 2,
        titel: "Bewältigung von Vorfällen",
        status: "NICHT_ERFÜLLT",
        begruendung: "Es gibt kein dokumentiertes Notfallmanagement für IT-Krisen.",
        gap: "Fehlende Meldefristen-Einhaltung möglich.",
        quick_fix: "Benennung der Meldebeauftragten und Erstellung der Notfallkontakte."
      },
      {
        nr: 3,
        titel: "Betriebskontinuität & Backup",
        status: "ERFÜLLT",
        begruendung: "Backup-Systeme sind hochmodern und offline verfügbar.",
        gap: "Keine signifikanten Lücken identifiziert.",
        quick_fix: "Regelmäßige jährliche Restore-Übung beibehalten."
      },
      {
        nr: 4,
        titel: "Sicherheit der Lieferkette",
        status: "NICHT_ERFÜLLT",
        begruendung: "Risiken durch Zulieferer werden derzeit vollständig ignoriert.",
        gap: "Keine Sicherheits-SLA in Zuliefererverträgen.",
        quick_fix: "Anpassung der Standard-Einkaufsbedingungen um IT-Sicherheitsklauseln."
      },
      {
        nr: 5,
        titel: "Kryptografie und Verschlüsselung",
        status: "NICHT_ERFÜLLT",
        begruendung: "Weder Datenübertragungen noch gespeicherte Konstruktionsdaten sind verschlüsselt.",
        gap: "Kein Verschlüsselungskonzept vorhanden, E-Mail-Verkehr erfolgt unverschlüsselt.",
        quick_fix: "Aktivierung von TLS 1.3 auf allen externen Schnittstellen und E-Mail-Gateways."
      },
      {
        nr: 6,
        titel: "Zugriffskontrolle und Asset-Management",
        status: "TEILWEISE",
        begruendung: "Active Directory ist vorhanden, jedoch fehlen rollenbasierte Zugriffskonzepte und eine vollständige Asset-Inventarisierung.",
        gap: "Kein zentrales Asset-Register, keine regelmäßige Überprüfung von Berechtigungen.",
        quick_fix: "Erstellung eines Asset-Inventars und Einführung von quartalsweisen Berechtigungsreviews."
      },
      {
        nr: 7,
        titel: "Multi-Faktor-Authentifizierung (MFA)",
        status: "NICHT_ERFÜLLT",
        begruendung: "MFA ist weder für VPN-Zugänge noch für Cloud-Dienste implementiert.",
        gap: "Sämtliche Remote-Zugänge sind nur passwortgeschützt.",
        quick_fix: "Sofortige Aktivierung von TOTP-basierter MFA für alle VPN- und Cloud-Zugänge."
      },
      {
        nr: 8,
        titel: "Cyberhygiene und Schulungen",
        status: "TEILWEISE",
        begruendung: "Es finden sporadische Schulungen statt, jedoch ohne festen Turnus oder Erfolgskontrolle.",
        gap: "Kein strukturiertes Awareness-Programm, keine Phishing-Simulationen.",
        quick_fix: "Einführung eines quartalsweisen Awareness-Programms mit Phishing-Simulationen."
      },
      {
        nr: 9,
        titel: "Meldepflichten und Kommunikation",
        status: "NICHT_ERFÜLLT",
        begruendung: "Es gibt keinen definierten Meldeprozess für Sicherheitsvorfälle an das BSI.",
        gap: "Weder Meldefristen noch Verantwortlichkeiten sind dokumentiert.",
        quick_fix: "Benennung eines Meldeverantwortlichen und Dokumentation der BSI-Meldefristen (24h/72h)."
      },
      {
        nr: 10,
        titel: "Einsatz von Netz- und Informationssystemen",
        status: "TEILWEISE",
        begruendung: "Grundlegende Netzwerkinfrastruktur ist vorhanden, jedoch ohne Segmentierung oder Monitoring.",
        gap: "Kein SIEM-System, keine Anomalieerkennung, kein zentrales Log-Management.",
        quick_fix: "Einrichtung eines zentralen Syslog-Servers als erste Stufe zum SIEM-Aufbau."
      }
    ]
  },
  auditor_brief: {
    inhalt: `Betreff: Kritische Analyse zur NIS2-Compliance der Müller GmbH
Datum: ${new Date().toLocaleDateString('de-DE')}
Vertraulichkeitsstufe: STRENG GEHEIM (Management only)

Sehr geehrte Geschäftsführung,

als beauftragte Prüfinstanz haben wir die IT-Landschaft der Präzisionsfertigung Müller GmbH tiefgreifend auditiert. Das Ergebnis ist eine deutliche Diskrepanz zwischen operativer Exzellenz im Maschinenbau und einem mangelhaften Reifegrad in der Cyber-Abwehr. 

Besonders besorgniserregend ist die Tatsache, dass Ihre gesamte 24/7 Produktion über denselben Standard-Internetanschluss gesteuert wird wie die Büro-E-Mails, ohne jegliche Firewall-Isolation (VLAN-Ebene). In einem realen Szenario reicht ein einziger Phishing-Link in der Buchhaltung aus, um über die SMB-Schnittstelle der CNC-Controller die gesamte Fräshalle kurzzuschließen.

Nach NIS2 (§30 BSIG-neu) sind Sie als Geschäftsführende Gesellschafter persönlich für die Umsetzung verantwortlich und können bei Fahrlässigkeit direkt belangt werden. Ein 'Augen zu'-Ansatz ist rechtlich nicht mehr haltbar. 

Wir raten dringend zur sofortigen Umsetzung der im Anhang gelisteten Quick-Wins, insbesondere der Einführung der MFA für alle Fernwartungs-Schnittstellen.

Mit freundlichen Grüßen,
Dieser Bericht wurde vom Zertifizierten Security-Board unter fachlicher Aufsicht eines IHK zertifizierten Cybersecurity Advisors erstellt.`
  }
};
