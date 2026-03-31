import { NextRequest, NextResponse } from "next/server";
import { transporter, FROM_DISP_NAME, FROM_EMAIL } from "@/lib/mail";

export async function POST(req: NextRequest) {
  try {
    const { to, subject, html } = await req.json();

    if (!process.env.STRATO_EMAIL_USER || !process.env.STRATO_EMAIL_PASS) {
      console.error("Missing STRATO_EMAIL credentials");
      return NextResponse.json({ error: "Email service not configured" }, { status: 500 });
    }

    if (!to || !subject || !html) {
      return NextResponse.json({ error: "Missing required data" }, { status: 400 });
    }

    const info = await transporter.sendMail({
      from: `"NIS2-Panik-Übersetzer" <${process.env.STRATO_EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html,
    });

    console.log("Message sent: %s", info.messageId);
    return NextResponse.json({ success: true, messageId: info.messageId });
  } catch (error: any) {
    console.error("Email Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
