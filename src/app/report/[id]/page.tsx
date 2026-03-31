"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ReportView } from "@/components/report-view";
import { Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportRecoveryPage() {
  const params = useParams();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchReport() {
      if (!params.id) return;
      
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("reports")
          .select("*")
          .eq("id", params.id)
          .single();

        if (error) {
          console.error("Fetch error:", error);
          setError("Bericht konnte nicht gefunden werden.");
        } else if (data) {
          // If report_data is stored as JSON, use it. Otherwise, assume data itself is the report
          const reportData = data.report_data || data;
          setReport(reportData);
        }
      } catch (err) {
        setError("Ein unerwarteter Fehler ist aufgetreten.");
      } finally {
        setLoading(false);
      }
    }

    fetchReport();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6">
        <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground uppercase text-[10px] font-black tracking-widest animate-pulse">Bericht wird geladen...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-2xl border border-red-500/20 flex items-center justify-center mb-6">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Hoppla!</h1>
        <p className="text-muted-foreground text-sm max-w-sm mb-8">{error || "Dieser Bericht existiert nicht oder der Link ist abgelaufen."}</p>
        <Button 
          onClick={() => router.push("/")}
          className="neo-btn h-12 px-8 uppercase font-black tracking-widest text-xs gap-2"
        >
          <ArrowLeft className="h-4 w-4" /> Zur Startseite
        </Button>
      </div>
    );
  }

  return (
    <div className="pt-px">
        <ReportView 
            report={report} 
            firmenname={report.meta?.firmenname || "Ihr Unternehmen"} 
            onBack={() => router.push("/")} 
        />
    </div>
  );
}
