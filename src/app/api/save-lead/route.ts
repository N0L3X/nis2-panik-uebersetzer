import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { transporter, FROM_DISP_NAME, FROM_EMAIL, isMailConfigured } from "@/lib/mail";
import { generateReportEmailHtml } from "@/lib/email-templates";

// Using Service Role for bypass RLS to ensure reports are always saved correctly
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { leadInfo, quickCheckAnswers, idData, answers, reportData } = body;
    const { userId, sessionId, quickCheckId } = idData;

    // 1. Save or Update Lead
    const { data: lead, error: lError } = await supabase
      .from('leads')
      .upsert({
        name: leadInfo.name,
        email: leadInfo.email,
        firmenname: leadInfo.company,
        branche: quickCheckAnswers.branche,
        session_id: sessionId,
        user_id: userId || null
      }, { onConflict: 'email' })
      .select()
      .single();

    if (lError) {
      console.error("Supabase lead error:", lError);
      throw new Error("Failed to save lead info");
    }

    // 2. Save Questionnaire Response
    const { data: response, error: rError } = await supabase
      .from('questionnaire_responses')
      .insert({
        lead_id: lead.id,
        user_id: userId || null,
        session_id: sessionId,
        quick_check_id: quickCheckId,
        branche: quickCheckAnswers.branche,
        answers: answers,
        completed: true
      })
      .select()
      .single();

    if (rError) {
      console.error("Supabase response error:", rError);
      throw new Error("Failed to save questionnaire results");
    }

    // 3. Create a formal 'Report' entry
    console.log("Saving formal report entry to DB...", { 
      sessionId, 
      betroffenheit: reportData.meta.betroffenheit,
      branche: reportData.meta.branche 
    });

    const reportToInsert = {
      user_id: userId || null,
      questionnaire_id: response.id,
      session_id: sessionId || null,
      branche: quickCheckAnswers.branche || reportData.meta.branche || 'sonstiges',
      firmenname: leadInfo.company || quickCheckAnswers.firmenname || reportData.meta.firmenname || 'Unbekannt',
      contact_email: leadInfo.email || reportData.meta.contact_email || 'info@example.com',
      betroffenheit: reportData.meta.betroffenheit || 'nicht_betroffen',
      version: reportData.meta.tool_version || '2.0',
      meta: reportData.meta,
      is_richtlinie: reportData.is_richtlinie,
      risiko_matrix: reportData.risiko_matrix,
      todo_liste: reportData.todo_liste,
      nis2_check: reportData.nis2_check,
      auditor_brief: reportData.auditor_brief,
      risk_score: reportData.risiko_matrix?.gesamt_risiko_score || 0,
      generation_status: 'completed',
      created_at: new Date().toISOString()
    };

    const { data: dbReport, error: repError } = await supabase
      .from('reports')
      .insert(reportToInsert)
      .select()
      .single();

    if (repError) {
      console.error("Supabase report table insert failed! CRITICAL:", JSON.stringify(repError, null, 2));
      console.error("Payload attempted:", JSON.stringify(reportToInsert, null, 2));
    } else {
      console.log("Formal report record created successfully ID:", dbReport.id);
    }

    // 4. Send Automated Professional Email
    if (isMailConfigured() && leadInfo.email) {
      try {
        const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://nis2uebersetzer.dc-infosec.de'}/dashboard`;
        const emailHtml = generateReportEmailHtml(
          leadInfo.name,
          leadInfo.company || quickCheckAnswers.firmenname,
          reportData.meta.betroffenheit,
          reportData.auditor_brief,
          dashboardUrl
        );

        await transporter.sendMail({
          from: `"${FROM_DISP_NAME}" <${FROM_EMAIL}>`,
          to: leadInfo.email,
          subject: `Ihr NIS2-Compliance Report: ${leadInfo.company || quickCheckAnswers.firmenname}`,
          html: emailHtml,
        });
        console.log(`Automated email sent to ${leadInfo.email}`);
      } catch (mailErr) {
        console.error("Failed to send automated email:", mailErr);
        // We don't fail the whole request if email fails
      }
    }

    return NextResponse.json({ 
      success: true, 
      leadId: lead.id, 
      responseId: response.id 
    });
    
  } catch (error: any) {
    console.error("Final Save Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
