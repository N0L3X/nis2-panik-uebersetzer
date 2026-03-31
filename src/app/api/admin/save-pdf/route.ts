import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import fs from "fs";
import path from "path";

export async function POST(req: NextRequest) {
  try {
    const { pdfBase64, filename, reportId, secret } = await req.json();

    // 1. Authorization check
    if (secret !== process.env.ADMIN_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Convert base64 to buffer
    const pdfBuffer = Buffer.from(pdfBase64, "base64");

    // 2. Local Save (E: Partition)
    // We use a relative path logic or absolute if known
    const localDir = "E:/Antigravity Agent/audit_reports";
    const localPath = path.join(localDir, filename || `Audit_${Date.now()}.pdf`);

    try {
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.writeFileSync(localPath, pdfBuffer);
      console.log(`[API] Saved PDF to local disk: ${localPath}`);
    } catch (fsErr) {
      console.error("[API] Failed to save to local disk:", fsErr);
    }

    // 3. Supabase Storage Upload
    let supabaseUrl = null;
    try {
      // Sanitize filename for Supabase (remove Umlaute, spaces, etc.)
      const storageSafeName = (filename || `Audit_${Date.now()}.pdf`)
        .replace(/[äÄ]/g, "ae")
        .replace(/[öÖ]/g, "oe")
        .replace(/[üÜ]/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/[^a-zA-Z0-9.\-_]/g, "_");

      const storagePath = `${reportId || "external"}/${storageSafeName}`;

      const { data, error: uploadErr } = await supabaseAdmin.storage
        .from("reports")
        .upload(storagePath, pdfBuffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadErr) {
        console.error("[API] Supabase Storage error:", uploadErr);
      } else if (data) {
        const { data: { publicUrl } } = supabaseAdmin.storage
          .from("reports")
          .getPublicUrl(data.path);
        supabaseUrl = publicUrl;
        console.log(`[API] Uploaded PDF to Supabase: ${supabaseUrl}`);
      }
    } catch (storageErr) {
      console.error("[API] Supabase Storage exception:", storageErr);
    }

    // 4. Update Database (if reportId is provided)
    if (reportId && reportId !== "sample") {
        try {
            await supabaseAdmin
                .from("reports")
                .update({ 
                    meta: { 
                        ...(await (await supabaseAdmin.from("reports").select("meta").eq("id", reportId).single()).data?.meta),
                        pdf_exported: true,
                        pdf_url: supabaseUrl,
                        last_export_at: new Date().toISOString()
                    }
                })
                .eq("id", reportId);
        } catch (dbErr) {
            console.error("[API] Database update error:", dbErr);
        }
    }

    return NextResponse.json({ 
        success: true, 
        localPath: localPath,
        supabaseUrl: supabaseUrl 
    });

  } catch (error) {
    console.error("[API] CRITICAL SAVE PDF ERROR:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
