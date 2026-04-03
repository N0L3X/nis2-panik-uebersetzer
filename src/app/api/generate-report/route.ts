import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { GeneratedReport, QuestionnaireAnswers, QuickCheckAnswers, Betroffenheit } from "@/lib/types";
import { calculateRealRiskReport } from "@/lib/risk-engine";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { quickCheckAnswers, betroffenheit, questionnaireAnswers, sessionId, userId } = await req.json();

    if (!quickCheckAnswers || !questionnaireAnswers) {
      return NextResponse.json({ error: "Missing required data" }, { status: 400 });
    }

    const prompt = `
Du bist das leitende KI-System des **Zertifizierten Security-Boards**.
Unter der fachlichen Aufsicht eines IHK Zertifizierten Cybersecurity Advisors erstellst du hochprofessionelle NIS2-Audits.
Deine Aufgabe ist eine **tiefgreifende, analytische Auswertung** eines Unternehmensprofils im Auftrag der Geschäftsführung.

DATEN-PROFIL:
- Unternehmen: ${quickCheckAnswers.firmenname || "KMU"}
- Sektor: ${quickCheckAnswers.branche} (Kritikalität: ${betroffenheit})
- Größe: ${quickCheckAnswers.mitarbeiter} Mitarbeiter, ca. ${quickCheckAnswers.umsatz} Jahresumsatz
- Branchenspezifische Daten: Achte besonders auf Felder wie 'kanzlei_stgb' (bei Kanzleien) oder 'kritis_energie' (bei Infrastruktur).

ROHDATEN DES FRAGEBOGENS (Analysiere diese bis ins kleinste Detail):
${JSON.stringify(questionnaireAnswers, null, 2)}

DEINE ANALYSE-STRATEGIE:
1. **Risiko-Korrelation**: Suche nach gefährlichen Kombinationen. (Beispiel: Fehlt MFA UND gibt es kein Patchmanagement? -> Extremes Risiko für Ransomware-Verbreitung).
2. **Sektor-Spezifik**: Ein Risiko in der "Gesundheit" (z.B. Patientendaten) wiegt schwerer als im "Handwerk". Passe die Auswirkungen entsprechend an. Erfinde KEINE branchenfremden Risiken.
3. **Massnahmen-Ableitung**: Leite aus jedem "Nein" oder "Teilweise" eine präzise, umsetzbare Massnahme ab mit konkretem §30-Bezug (BSIG-neu).
4. **EUR-Schaeden**: Kalkuliere für jeden kritischen Befund einen realistischen geschätzten Tages- oder Jahresschaden in EUR (KMU-Durchschnittswerte nutzen).
5. **Tonalitaet**: Professionell, alarmierend wo nötig, konstruktiv und lösungsorientiert. Keine Floskeln.

DIE 10 PFLICHTMASSNAHMEN §30 BSIG-NEU (alle 10 MÜSSEN im nis2_check bewertet werden):
Nr. 1 - Risikoanalyse & Informationssicherheits-Governance (ISMS, Richtlinien, GF-Verantwortung §38 NIS2UmsuCG)
Nr. 2 - Bewältigung von Sicherheitsvorfällen (Incident Response Plan, BSI-Meldepflicht 24h/72h/1 Monat)
Nr. 3 - Betriebskontinuität & Backup (BCM, Disaster Recovery, Krisenmanagement, RTO/RPO)
Nr. 4 - Sicherheit der Lieferkette (Zulieferer-Audits, SVV-Verträge, Drittanbieter-Risikomanagement)
Nr. 5 - Netzwerk- & Systemsicherheit (Segmentierung, Patches, OT/IT-Trennung, Firewall)
Nr. 6 - Wirksamkeitsbewertung (Penetrationstests, Schwachstellen-Scans, Reifegrad-Audits mind. 1x/Jahr)
Nr. 7 - Cyberhygiene & Mitarbeiterschulung (Phishing-Awareness, Security-Trainings, Richtlinien)
Nr. 8 - Kryptografie & Verschlüsselung (Festplatte, E-Mail S/MIME, TLS 1.3, VPN, Datenspeicherung)
Nr. 9 - Personalsicherheit & Asset-Management (Zugangskontrolle, Offboarding-Prozess, CMDB/Inventar)
Nr. 10 - Multi-Faktor-Authentifizierung (MFA für alle privilegierten Konten & alle Fernzugriffe)

GEWÜNSCHTES FORMAT (NUR VALIDES JSON - kein Markdown ausserhalb der String-Felder):
{
  "meta": {
    "generiert_am": "${new Date().toISOString()}",
    "tool_version": "3.0-Elite-DeepAudit",
    "betroffenheit": "${betroffenheit}",
    "branche": "${quickCheckAnswers.branche}",
    "disclaimer": "Dieser Audit-Report wurde auf Basis Ihrer Angaben durch eine KI-gestützte Analyse erstellt, betreut durch zertifizierte Cybersecurity-Advisors des Security-Boards. Er stellt eine technische Ersteinschätzung dar und ersetzt keine formale Zertifizierung durch das BSI oder einen zugelassenen Prüfer."
  },
  "is_richtlinie": {
    "titel": "Strategische IS-Richtlinie für ${quickCheckAnswers.firmenname || 'das Unternehmen'}",
    "version": "1.0-NIS2-Compliance-${new Date().getFullYear()}",
    "inhalt": "Generiere eine vollständige IS-Richtlinie (ca. 1000 Wörter). Verwende Markdown (# Kapitel, ## Unterkapitel, **fett** für Schlüsselbegriffe). Verweise explizit auf §30 BSIG-neu Nummern. Gehe auf branchenspezifische Gefahren für den Sektor '${quickCheckAnswers.branche}' ein. Struktur: 1.Präambel und Grundwerte, 2.Geltungsbereich, 3.Governance und Verantwortung (§38 NIS2UmsuCG - persönliche GF-Haftung), 4.Operative Sicherheitsbereiche (je §30 Nr.1-10 als Unterkapitel mit konkreten TOMs), 5.Abschlussbestimmungen und Inkrafttreten."
  },
  "risiko_matrix": {
    "zusammenfassung": "Prägnante Gesamtlage in 4-5 Sätzen. Muss den geschätzten maximalen Tagesschaden in EUR bei einem Totalausfall enthalten.",
    "gesamt_risiko_score": 0, // WICHTIG: Wert zwischen 0 und 100 (Prozent). 0 = kein Risiko, 100 = maximales Risiko. Berechne den gewichteten Durchschnitt aller Risikowerte.
    "risiken": [
      {
        "id": "R-01",
        "titel": "Prägnanter Risikotitel",
        "beschreibung": "Detailanalyse exakt auf Basis der Fragebogen-Antworten. Konkreter Schaden in EUR nennen.",
        "wahrscheinlichkeit": 4,
        "wahrscheinlichkeit_begruendung": "Begründung mit direktem Bezug auf die Fragebogen-Antworten.",
        "auswirkung": 5,
        "auswirkung_begruendung": "Konkreter Schaden mit realistischer EUR-Schätzung.",
        "risikowert": 20,
        "kategorie": "KRITISCH",
        "massnahme": "Konkrete Massnahme mit Zeitrahmen und Verantwortlichkeit.",
        "paragraph_30_bezug": "Art. 21 Abs. 2 lit. X NIS2 / §30 Nr. Y BSIG-neu",
        "aufwand": "HOCH"
      }
    ]
  },
  "todo_liste": {
    "sofort": [{"massnahme": "...", "zeitaufwand": "...", "selbst_machbar": "ja", "kosten": "0 EUR", "bezug_risiko_ids": ["R-01"]}],
    "bald": [{"massnahme": "...", "zeitaufwand": "...", "selbst_machbar": "mit_anleitung", "kosten": "Mittel", "bezug_risiko_ids": ["R-01"]}],
    "mittelfristig": [{"massnahme": "...", "zeitaufwand": "...", "selbst_machbar": "extern", "kosten": "Hoch", "bezug_risiko_ids": ["R-01"]}]
  },
  "nis2_check": {
    "erfuellt": 0,
    "teilweise": 0,
    "nicht_erfuellt": 0,
    "massnahmen": [
      {"nr": 1, "titel": "Risikoanalyse & Governance", "status": "NICHT_ERFÜLLT", "begruendung": "Status-Begründung auf Basis der Antworten.", "gap": "Was fehlt konkret?", "quick_fix": "Erster umsetzbarer Schritt (innerhalb 1 Woche machbar)."},
      {"nr": 2, "titel": "Bewältigung von Sicherheitsvorfällen", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 3, "titel": "Betriebskontinuität & Backup", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 4, "titel": "Sicherheit der Lieferkette", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 5, "titel": "Netzwerk- & Systemsicherheit", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 6, "titel": "Wirksamkeitsbewertung & Pentests", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 7, "titel": "Cyberhygiene & Mitarbeiterschulung", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 8, "titel": "Kryptografie & Verschlüsselung", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 9, "titel": "Personalsicherheit & Asset-Management", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."},
      {"nr": 10, "titel": "Multi-Faktor-Authentifizierung (MFA)", "status": "NICHT_ERFÜLLT", "begruendung": "...", "gap": "...", "quick_fix": "..."}
    ]
  },
  "auditor_brief": {
    "inhalt": "Formeller Auditor-Brief an die GF. Stil: sachlich, präzise, DIN-Brief-ähnlich, KEINE Floskeln, KEIN Marketing. Struktur: Betreff: NIS2-Compliance-Audit [Firmenname] | Datum: [Datum] | Anrede: Sehr geehrte Geschäftsführung, | Absatz 1: Zusammenfassung des Befundes | Absatz 2: Das kritischste Risiko mit konkretem EUR-Schaden | Absatz 3: Handlungsauftrag gemäss §38 NIS2UmsuCG (persönliche GF-Haftung) | Absatz 4: Empfehlung nächste Schritte | Signatur: Mit freundlichen Grüssen, Das Security-Board Auditor-Team | Letzter Satz (Pflicht): Dieser Bericht wurde vom Zertifizierten Security-Board unter fachlicher Aufsicht eines IHK zertifizierten Cybersecurity Advisors erstellt."
  }
}
ABSOLUT PFLICHT: Das Feld 'nis2_check.massnahmen' MUSS EXAKT 10 Objekte enthalten (Nr. 1 bis Nr. 10 - einen für jede der 10 §30 BSIG-neu Pflichtmassnahmen). Bewerte jeden Punkt individuell auf Basis der konkreten Fragebogen-Antworten. Der Wert von 'status' darf nur "ERFÜLLT", "TEILWEISE" oder "NICHT_ERFÜLLT" sein.
`;

    // Configure and call Gemini — with fallback to local risk-engine
    let reportContent: GeneratedReport;
    let llmModel = "gemini-2.5-pro";

    try {
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-pro",
        generationConfig: {
          responseMimeType: "application/json",
        }
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const reportContentString = response.text();
      reportContent = JSON.parse(reportContentString) as GeneratedReport;

      // Normalize risk score to 0-100 scale
      if (reportContent.risiko_matrix?.gesamt_risiko_score !== undefined) {
        const score = reportContent.risiko_matrix.gesamt_risiko_score;
        reportContent.risiko_matrix.gesamt_risiko_score = Math.max(0, Math.min(100, Math.round(score * 10) / 10));
      }
    } catch (aiError: any) {
      console.error("Gemini AI generation failed, using local fallback:", aiError.message);
      reportContent = calculateRealRiskReport(quickCheckAnswers, betroffenheit, questionnaireAnswers);
      llmModel = "fallback-risk-engine";
    }

    // Report in Supabase speichern (Admin Client für absolute Persistenz-Garantie)
    console.log("Attempting to save report to Supabase...", { 
      firmenname: quickCheckAnswers.firmenname, 
      email: quickCheckAnswers.email,
      betroffenheit 
    });

    const meta = {
      ...reportContent.meta,
      tier: "FREE" 
    };

    const reportDataToInsert = {
      user_id: userId || null,
      session_id: sessionId || null,
      questionnaire_id: null,
      betroffenheit: betroffenheit || reportContent.meta.betroffenheit || 'nicht_betroffen',
      branche: quickCheckAnswers.branche || reportContent.meta.branche || 'sonstiges',
      firmenname: quickCheckAnswers.firmenname || reportContent.meta.firmenname || "KMU",
      contact_email: quickCheckAnswers.email || reportContent.meta.contact_email || "info@example.com",
      meta,
      is_richtlinie: reportContent.is_richtlinie,
      risiko_matrix: reportContent.risiko_matrix,
      todo_liste: reportContent.todo_liste,
      nis2_check: reportContent.nis2_check,
      auditor_brief: reportContent.auditor_brief,
      risk_score: reportContent.risiko_matrix?.gesamt_risiko_score || 0,
      generation_status: "completed",
      llm_model: llmModel,
      llm_tokens_used: 0, 
    };

    const { data: savedReport, error: dbError } = await supabaseAdmin
      .from("reports")
      .insert(reportDataToInsert)
      .select()
      .single();

    if (dbError) {
      console.error("CRITICAL DB ERROR while saving report:", JSON.stringify(dbError, null, 2));
      console.error("Payload attempted:", JSON.stringify(reportDataToInsert, null, 2));
      // We don't fail the whole request because the user waiting for the report should still get the content
    } else {
      console.log("Report successfully saved with ID:", savedReport.id);
      // Trigger Email Notification (Optional/Background)
      const leadEmail = quickCheckAnswers.email || "info@example.com";
      try {
        await fetch(`${req.nextUrl.origin}/api/send-email`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: leadEmail,
            subject: "Ihr NIS2-Compliance-Report ist fertig!",
            html: `
              <h1>Hallo ${quickCheckAnswers.firmenname || "Nutzer"},</h1>
              <p>Ihr NIS2-Compliance-Audit-Report wurde erfolgreich erstellt (KI-gestützte Analyse, betreut durch das Zertifizierte Security-Board).</p>
              <div style="background: #f8fafc; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0; margin: 20px 0;">
                <p style="margin-top: 0;"><strong>Branche:</strong> ${quickCheckAnswers.branche}</p>
                <p><strong>Risiko-Score:</strong> ${reportContent.risiko_matrix.gesamt_risiko_score.toFixed(1)}%</p>
                <a href="${req.nextUrl.origin}/report/${savedReport.id}" style="display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 10px;">Bericht online ansehen</a>
              </div>
              <p>Bewahren Sie diesen Link gut auf. Sie können Ihren Bericht darüber jederzeit erneut aufrufen und als PDF exportieren.</p>
            `
          })
        });
      } catch (e) {
        console.error("Email send trigger failed:", e);
      }
    }

    return NextResponse.json(reportContent);
  } catch (error: any) {
    console.error("Error generating report:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
