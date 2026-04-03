// Shared NIS2 Core Measures — §30 BSIG-neu (10 Pflichtmaßnahmen)
// Used by render-pdf, render-html, and fallback logic

export interface NIS2Measure {
  nr: number;
  titel: string;
  gap: string;
  quick_fix: string;
}

export const NIS2_CORE_MEASURES: NIS2Measure[] = [
  { nr: 1, titel: "Risikomanagement & Governance", gap: "Fehlende systemische Risikoanalyse der IT/OT-Werte.", quick_fix: "Einführung eines zentralen ISMS-Risikoregisters." },
  { nr: 2, titel: "Bewältigung von Sicherheitsvorfällen", gap: "Kein Incident Response Plan für Cyber-Angriffe vorhanden.", quick_fix: "Erstellung eines Notfall-Playbooks (SOPs)." },
  { nr: 3, titel: "Betriebskontinuität & Backup", gap: "Wiederherstellungstests werden unregelmäßig durchgeführt.", quick_fix: "Automatisierung von Restore-Tests & Disaster Recovery." },
  { nr: 4, titel: "Sicherheit der Lieferkette", gap: "Keine Auditierung kritischer Zulieferer (Supplier Risk).", quick_fix: "Einführung von Sicherheits-Fragebögen für Vendoren." },
  { nr: 5, titel: "Sicherheit in Netzwerken & Systemen", gap: "Mangelnde Netzsegmentierung zwischen IT und Produktion.", quick_fix: "Implementierung von VLANs und Firewall-Isolation." },
  { nr: 6, titel: "Bewertung der Wirksamkeit", gap: "Keine regelmäßigen Penetrationstests durchgeführt.", quick_fix: "Beauftragung eines externen Schwachstellen-Audits." },
  { nr: 7, titel: "Cyberhygiene & Schulung", gap: "Mitarbeiter sind nicht für Phishing-Gefahren sensibilisiert.", quick_fix: "Rollout einer Security Awareness Training-Plattform." },
  { nr: 8, titel: "Kryptografie & Verschlüsselung", gap: "Datenübertragung im internen Netz oft unverschlüsselt.", quick_fix: "Erzwingen von TLS 1.3 und E2E-Verschlüsselung." },
  { nr: 9, titel: "Zugriffskontrolle & Asset-Management", gap: "Administrative Accounts nutzen keine Multi-Faktor-Auth.", quick_fix: "Sofortige Aktivierung von MFA für alle Privilegierten Konten." },
  { nr: 10, titel: "Multi-Faktor-Authentifizierung", gap: "Keine lückenlose Dokumentation aller Endpunkte (Shadow IT).", quick_fix: "Einsatz eines automatisierten Network Discovery Tools." },
];

// Helper: merge AI-generated measures with fallback data
export function mergeWithCoreMeasures(reportMeasures: any[] = []) {
  return NIS2_CORE_MEASURES.map(base => {
    const existing = reportMeasures.find(
      (m: any) => m.nr === base.nr || m.titel?.includes(base.titel)
    );
    return {
      ...base,
      status: existing?.status || "NICHT_ERFÜLLT",
      gap: existing?.gap || base.gap,
      quick_fix: existing?.quick_fix || base.quick_fix,
      begruendung: existing?.begruendung || "",
    };
  });
}
