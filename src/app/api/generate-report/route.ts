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

ROHDATEN DES FRAGEBOGENS (Analysiere diese bis ins kleinste Detail):
${JSON.stringify(questionnaireAnswers, null, 2)}

DEINE ANALYSE-STRATEGIE:
1. **Risiko-Korrelation**: Suche nach gefährlichen Kombinationen. (Beispiel: Fehlt MFA UND gibt es kein Patchmanagement? -> Extremes Risiko für Ransomware-Verbreitung).
2. **Sektor-Spezifik**: Ein Risiko in der "Gesundheit" (z.B. Patientendaten) wiegt schwerer als im "Handwerk". Passe die Auswirkungen (Impact) entsprechend an.
3. **Maßnahmen-Ableitung**: Leite aus jedem 'Nein' oder 'Teilweise' eine präzise, umsetzbare Maßnahme ab, die den Anforderungen von §30 BSIG-neu (NIS2-Umsetzung) entspricht.
4. **Tonalität**: Professionell, alarmierend wo nötig, aber konstruktiv (Lösungsorientiert).

GEWÜNSCHTES FORMAT (NUR VALIDES JSON):
{
  "meta": { 
    "generiert_am": "${new Date().toISOString()}", 
    "tool_version": "2.0-Gemini-DeepAudit", 
    "betroffenheit": "${betroffenheit}", 
    "branche": "${quickCheckAnswers.branche}", 
    "disclaimer": "Dieser Deep-Audit Report wurde von Gemini 1.5 Pro auf Basis Ihrer Angaben erstellt. Er stellt eine technische Ersteinschätzung dar und ersetzt keine Zertifizierung durch das BSI." 
  },
  "is_richtlinie": { 
    "titel": "Strategische IS-Richtlinie für ${quickCheckAnswers.firmenname || 'das Unternehmen'}", 
    "version": "1.0-NIS2-Compliance", 
    "inhalt": "Generiere hier eine detaillierte, ca. 1000 Wörter umfassende Richtlinie. Nutze Markdown-Formatierung (#, ##, *). Gehe auf Sektor-spezifische Gefahren ein." 
  },
  "risiko_matrix": { 
    "zusammenfassung": "Eine prägnante Zusammenfassung der Gesamtlage (ca. 4-5 Sätze).", 
    "gesamt_risiko_score": 0, /* Ein Wert zwischen 0 und 100 */
    "risiken": [
      {
        "id": "R1",
        "titel": "Prägnanter Titel",
        "beschreibung": "Detailanalyse des Risikos basierend auf den Antworten.",
        "wahrscheinlichkeit": 4, /* 1-5 */
        "wahrscheinlichkeit_begruendung": "Warum ist das wahrscheinlich?",
        "auswirkung": 5, /* 1-5 */
        "auswirkung_begruendung": "Welcher Schaden droht konkret?",
        "risikowert": 20, /* wahrscheinlichkeit * auswirkung */
        "kategorie": "KRITISCH", /* NIEDRIG, MITTEL, HOCH, KRITISCH */
        "massnahme": "Was ist zu tun?",
        "paragraph_30_bezug": "Welcher Punkt aus §30 NIS2 (1-10) wird hier verletzt?",
        "aufwand": "HOCH" /* GERING, MITTEL, HOCH */
      }
    ]
  },
  "todo_liste": { 
    "sofort": [{"massnahme": "...", "zeitaufwand": "...", "kosten": "...", "bezug_risiko_ids": ["R1"]}],
    "bald": [...],
    "mittelfristig": [...] 
  },
  "nis2_check": { 
    "erfuellt": 0, 
    "teilweise": 0, 
    "nicht_erfuellt": 0, 
    "massnahmen": [
      {"nr": 1, "titel": "Risikoanalyse", "status": "NICHT_ERFÜLLT", "begruendung": "Warum?", "gap": "Was fehlt?", "quick_fix": "Erster Schritt zur Besserung"}
    ]
  },
  "auditor_brief": { 
    "inhalt": "Ein vertraulicher Text für die Geschäftsführung/IT-Leiter (Markdown). Erwähne am Ende, dass dieser Bericht vom **Zertifizierten Security-Board** unter fachlicher Aufsicht eines IHK zertifizierten Advisors erstellt wurde." 
  }
}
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

    const reportDataToInsert = {
      user_id: userId || null,
      session_id: sessionId || null,
      questionnaire_id: null,
      betroffenheit: betroffenheit || reportContent.meta.betroffenheit || 'nicht_betroffen',
      branche: quickCheckAnswers.branche || reportContent.meta.branche || 'sonstiges',
      firmenname: quickCheckAnswers.firmenname || reportContent.meta.firmenname || "KMU",
      contact_email: quickCheckAnswers.email || reportContent.meta.contact_email || "info@example.com",
      meta: reportContent.meta,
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
              <p>Ihr NIS2-Compliance-Audit-Report wurde erfolgreich erstellt (powered by Gemini).</p>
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

