import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { GeneratedReport, QuestionnaireAnswers, QuickCheckAnswers, Betroffenheit } from "@/lib/types";

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { quickCheckAnswers, betroffenheit, questionnaireAnswers, sessionId, userId } = await req.json();

    if (!quickCheckAnswers || !questionnaireAnswers) {
      return NextResponse.json({ error: "Missing required data" }, { status: 400 });
    }

    const prompt = `
Du bist ein leitender Auditor für Informationssicherheit und ein weltweit führender Experte für die EU-Richtlinie NIS2.
Deine Aufgabe ist eine **tiefgreifende, analytische Auswertung** eines Unternehmensprofils und eines spezifischen IT-Sicherheits-Fragebogens.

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
    "inhalt": "Ein vertraulicher Text für die Geschäftsführung/IT-Leiter über die kritischsten Baustellen (Markdown)." 
  }
}
`;

    // Configure and call Gemini
    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-pro",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const reportContentString = response.text();
    const reportContent = JSON.parse(reportContentString) as GeneratedReport;

    // Report in Supabase speichern (Admin Client für absolute Persistenz-Garantie)
    const { data: savedReport, error: dbError } = await supabaseAdmin
      .from("reports")
      .insert({
        user_id: userId || null,
        session_id: sessionId,
        questionnaire_id: null,
        betroffenheit,
        branche: quickCheckAnswers.branche,
        firmenname: quickCheckAnswers.firmenname,
        contact_email: quickCheckAnswers.email,
        is_richtlinie: reportContent.is_richtlinie,
        risiko_matrix: reportContent.risiko_matrix,
        todo_liste: reportContent.todo_liste,
        nis2_check: reportContent.nis2_check,
        auditor_brief: reportContent.auditor_brief,
        generation_status: "completed",
        llm_model: "gemini-1.5-pro",
        llm_tokens_used: 0, 
      })
      .select()
      .single();

    if (dbError) {
      console.error("Error saving report to DB:", dbError);
    } else {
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

