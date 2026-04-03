"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Search, 
  RefreshCcw, 
  Download, 
  Mail, 
  AlertTriangle, 
  CheckCircle2, 
  ChevronRight,
  Filter,
  FileText,
  ExternalLink,
  Lock,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateReportPDF, generateReportHTML } from "@/lib/pdf-generator";
import { marketingSampleReport } from "@/lib/marketing-sample-data";
import { Globe } from "lucide-react";
import Link from "next/link";

export default function AdminReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [secret, setSecret] = useState<string>("");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check URL for secret on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlSecret = urlParams.get("secret");
    if (urlSecret) {
      setSecret(urlSecret);
      handleLogin(urlSecret);
    } else {
      const savedSecret = localStorage.getItem("nis2_admin_secret");
      if (savedSecret) {
        setSecret(savedSecret);
        handleLogin(savedSecret);
      }
    }
  }, []);

  const handleLogin = async (providedSecret: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/reports?secret=${providedSecret}`);
      if (res.ok) {
        const data = await res.json();
        setReports(Array.isArray(data.reports) ? data.reports : []);
        setIsAuthorized(true);
        localStorage.setItem("nis2_admin_secret", providedSecret);
      } else {
        const errData = await res.json();
        setError(errData.error || "Ungültiger Admin-Secret");
        setIsAuthorized(false);
      }
    } catch (err) {
      setError("Verbindungsfehler zur API");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (reportId: string) => {
    setResendingId(reportId);
    try {
      const res = await fetch("/api/admin/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, secret })
      });
      if (res.ok) {
        alert("E-Mail wurde erfolgreich erneut gesendet.");
      } else {
        const data = await res.json();
        alert(`Fehler: ${data.error}`);
      }
    } catch (err) {
      alert("Fehler beim Senden der E-Mail.");
    } finally {
      setResendingId(null);
    }
  };

  const filteredReports = (reports || []).filter(r => 
    r.firmenname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.contact_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.id?.includes(searchTerm)
  );

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md glass-card p-10 border-white/5 text-center"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-2xl border border-primary/20 flex items-center justify-center mx-auto mb-8">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Admin Zugang</h1>
          <p className="text-muted-foreground text-sm mb-8">Bitte geben Sie das Admin-Secret ein, um fortzufahren.</p>
          
          <div className="space-y-4">
            <input 
              type="password"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Admin Secret..."
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white text-center font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              onKeyDown={(e) => e.key === "Enter" && handleLogin(secret)}
            />
            <Button 
              onClick={() => handleLogin(secret)}
              disabled={loading || !secret}
              className="w-full neo-btn h-12 uppercase font-black tracking-widest text-xs gap-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Authorisieren"}
            </Button>
            {error && (
              <p className="text-red-400 text-[10px] font-bold uppercase tracking-widest mt-2">{error}</p>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] pb-24">
      {/* Navbar Overlay */}
      <div className="fixed top-0 left-0 right-0 h-20 border-b border-white/5 bg-[#020617]/50 backdrop-blur-xl z-40 flex items-center px-8 justify-between">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
                <h2 className="text-white font-black uppercase tracking-tight text-sm">NIS2 Admin Panel</h2>
                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Berichts-Management v1.0</p>
            </div>
        </div>
        
        <div className="flex items-center gap-4">
            <Link href="/">
                <Button variant="ghost" className="text-muted-foreground hover:text-white text-[10px] font-black uppercase tracking-widest gap-2">
                    <ArrowLeft className="h-3 w-3" /> Zur Seite
                </Button>
            </Link>
            <Button 
                onClick={() => {
                    localStorage.removeItem("nis2_admin_secret");
                    setIsAuthorized(false);
                }}
                variant="outline" 
                className="border-white/10 text-muted-foreground hover:text-white text-[10px] font-black uppercase tracking-widest"
            >
                Log Out
            </Button>
        </div>
      </div>

      <div className="pt-32 container mx-auto px-6 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
                <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight">Alle <span className="text-primary italic">Berichte</span></h1>
                <p className="text-muted-foreground mt-4 max-w-xl">
                    Übersicht aller generierten Audits und Kundenanfragen. Hier können Sie Berichte manuell erneut versenden oder herunterladen.
                </p>
            </div>
            
            <div className="flex items-center gap-3">
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="ID, Firma oder Email..." 
                        className="bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs font-bold uppercase tracking-widest text-white focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all w-64"
                    />
                </div>
                <Button 
                    onClick={() => handleLogin(secret)}
                    variant="outline"
                    className="h-11 w-11 p-0 border-white/10 hover:bg-white/5"
                >
                    <RefreshCcw className={`h-4 w-4 text-muted-foreground ${loading ? 'animate-spin text-primary' : ''}`} />
                </Button>
            </div>
        </div>

        {/* Marketing Alpha Section */}
        <div className="mb-12">
            <div className="glass-card border-primary/20 bg-primary/5 p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/10 blur-3xl rounded-full" />
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest">PREMIUM MARKETING ASSETS</span>
                    </div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Marketing-Muster <span className="text-primary italic">PDF</span></h3>
                    <p className="text-muted-foreground text-xs max-w-md uppercase leading-relaxed font-bold tracking-tight">
                        Generieren Sie einen professionell gebrandeten Musterbericht für Werbezwecke. 
                        Dieses PDF enthält realistische Beispieldaten der <span className="text-white italic">Präzisionswerkzeuge Müller GmbH</span> und ist mit einem Wasserzeichen versehen.
                    </p>
                </div>
                <div className="relative z-10 flex flex-col sm:flex-row gap-3">
                        <Button 
                            onClick={async () => {
                                setLoading(true);
                                await generateReportHTML(marketingSampleReport, "Muster-Firma HTML Preview");
                                setLoading(false);
                            }}
                            variant="outline"
                            className="border-white/20 text-white font-black uppercase tracking-widest text-[10px] h-12 px-8 gap-3 hover:bg-white/5"
                        >
                            <Globe className="h-4 w-4" />
                            Muster HTML
                        </Button>
                        <Button 
                            onClick={async () => {
                                setLoading(true);
                                await generateReportPDF(marketingSampleReport, "Präzisionswerkzeuge Müller GmbH", true, secret);
                                setLoading(false);
                            }}
                            disabled={loading}
                            className="bg-primary hover:bg-primary/80 text-white font-black uppercase tracking-widest text-[10px] h-12 px-8 gap-3 shadow-lg shadow-primary/20 ring-1 ring-white/20"
                        >
                            <FileText className="h-4 w-4" />
                            Muster PDF laden
                        </Button>
                </div>
            </div>
        </div>

        {/* Reports Table Wrapper */}
        <div className="glass-card border-white/5 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/5 bg-white/[0.02]">
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Unternehmen / Kontakt</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Datum / Status</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Risk Score</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Aktionen</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        <AnimatePresence mode="popLayout">
                            {filteredReports.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-20 text-center text-muted-foreground uppercase text-[10px] font-black tracking-widest">
                                        {loading ? "Lade Berichte..." : "Keine Berichte gefunden."}
                                    </td>
                                </tr>
                            ) : (
                                filteredReports.map((report, i) => (
                                    <motion.tr 
                                        key={report.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="hover:bg-white/[0.01] transition-colors group"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white mb-1 group-hover:text-primary transition-colors">
                                                {report.firmenname || "Unbekannt"}
                                            </div>
                                            <div className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                                                {report.contact_email || "Keine E-Mail"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-white mb-1">
                                                {new Date(report.created_at).toLocaleDateString("de-DE", { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })} Uhr
                                            </div>
                                            <div className="flex items-center gap-1.5 text-[8px] font-black uppercase tracking-widest text-green-400">
                                                <CheckCircle2 className="h-2.5 w-2.5" /> Generiert
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full rounded-full ${
                                                            (report.risiko_matrix?.gesamt_risiko_score || 0) > 70 ? 'bg-red-500' :
                                                            (report.risiko_matrix?.gesamt_risiko_score || 0) > 40 ? 'bg-amber-500' : 'bg-green-500'
                                                        }`}
                                                        style={{ width: `${report.risiko_matrix?.gesamt_risiko_score || 0}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs font-black text-white">{report.risiko_matrix?.gesamt_risiko_score?.toFixed(0) || 0}%</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button 
                                                    onClick={() => handleResend(report.id)}
                                                    disabled={resendingId === report.id}
                                                    variant="outline" 
                                                    size="sm"
                                                    className="h-8 border-white/10 hover:border-primary/50 text-[9px] font-black uppercase tracking-widest gap-2"
                                                >
                                                    {resendingId === report.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
                                                    Resend
                                                </Button>
                                                <Button 
                                                    onClick={async () => {
                                                        const reportData = report.report_data || report;
                                                        await generateReportHTML(reportData, report.firmenname);
                                                    }}
                                                    variant="outline" 
                                                    size="sm"
                                                    className="h-8 border-white/10 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest gap-2"
                                                >
                                                    <Globe className="h-3 w-3" />
                                                    HTML
                                                </Button>
                                                <Button 
                                                    onClick={async () => {
                                                        const reportData = report.report_data || report;
                                                        // Ensure ID is present for server-side saving
                                                        if (!reportData.id) reportData.id = report.id;
                                                        await generateReportPDF(reportData, report.firmenname, false, secret);
                                                    }}
                                                    variant="outline" 
                                                    size="sm"
                                                    className="h-8 border-white/10 hover:bg-primary hover:border-primary hover:text-white text-[9px] font-black uppercase tracking-widest gap-2"
                                                >
                                                    <Download className="h-3 w-3" />
                                                    PDF
                                                </Button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </tbody>
                </table>
            </div>
        </div>
      </div>

      <style jsx global>{`
        .glass-card {
            background: rgba(255, 255, 255, 0.02);
            backdrop-filter: blur(10px);
            border-radius: 1.5rem;
            border: 1px solid rgba(255, 255, 255, 0.05);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }
        .neo-btn {
            background: #3b82f6;
            color: white;
            border-radius: 0.75rem;
            box-shadow: 0 4px 0 #1e40af;
            transition: all 0.1s;
        }
        .neo-btn:active {
            transform: translateY(2px);
            box-shadow: 0 2px 0 #1e40af;
        }
      `}</style>
    </div>
  );
}
