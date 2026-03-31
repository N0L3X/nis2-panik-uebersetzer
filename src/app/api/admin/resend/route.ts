import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  try {
    const { reportId, secret } = await req.json();

    if (!secret || secret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!reportId) {
      return NextResponse.json({ error: "Missing report ID" }, { status: 400 });
    }

    // Fetch the report data
    const { data: report, error } = await supabaseAdmin
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .single();

    if (error || !report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }

    // Trigger Email (using the same logic as in generate-report)
    const leadEmail = report.contact_email;
    const origin = req.nextUrl.origin;

    const emailResponse = await fetch(`${origin}/api/send-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: leadEmail,
        subject: `Erinnerung: Ihr NIS2-Compliance-Report (${report.firmenname})`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h1 style="color: #1e293b;">Hallo ${report.firmenname || "Nutzer"},</h1>
            <p>Dies ist eine Erinnerung an Ihren NIS2-Compliance-Audit-Report.</p>
            <p><strong>Branche:</strong> ${report.branche}</p>
            <p><strong>Risiko-Score:</strong> ${report.risiko_matrix.gesamt_risiko_score.toFixed(1)}/100</p>
            <br/>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${origin}/report/${report.id}" style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Bericht ansehen & herunterladen</a>
            </div>
            <p style="color: #64748b; font-size: 0.875rem;">Falls der Button nicht funktioniert, kopieren Sie diesen Link in Ihren Browser: <br/> ${origin}/report/${report.id}</p>
          </div>
        `
      })
    });

    if (!emailResponse.ok) {
      const errorData = await emailResponse.json();
      return NextResponse.json({ error: "Failed to send email", detail: errorData }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Admin Resend API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
