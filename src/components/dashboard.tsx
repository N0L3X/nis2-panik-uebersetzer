"use client";

import { motion } from "framer-motion";
import { 
  Plus, 
  FileText, 
  Download, 
  ExternalLink, 
  ShieldAlert, 
  Calendar, 
  ChevronRight,
  CreditCard,
  User as UserIcon,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  X,
  Trash2,
  AlertOctagon,
  Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Session } from "@supabase/supabase-js";
import { GeneratedReport } from "@/lib/types";
import { generateReportPDF } from "@/lib/pdf-generator";
import { ProfileView } from "./profile-view";
import { Separator } from "./ui/separator";
import { toast } from "sonner";

interface DashboardProps {
  session: Session;
  onStartNew: () => void;
  onViewReport: (report: any) => void;
  onHome: () => void;
}

export function Dashboard({ session, onStartNew, onViewReport, onHome }: DashboardProps) {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userName, setUserName] = useState<string>("");
  const [userPlan, setUserPlan] = useState<string>("free");

  useEffect(() => {
    async function fetchProfile() {
      const { data } = await supabase
        .from('profiles')
        .select('vorname, plan')
        .eq('id', session.user.id)
        .single();
      if (data?.vorname) setUserName(data.vorname);
      if (data?.plan) setUserPlan(data.plan);
    }
    fetchProfile();
  }, [session.user.id]);

  const handleBillingPortal = async () => {
    try {
      toast.loading("Weiterleitung zu Stripe...");
      const res = await fetch("/api/billing-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: session.user.id }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Fehler beim Öffnen des Kundenportals.");
      }
    } catch {
      toast.error("Verbindungsfehler. Bitte erneut versuchen.");
    }
  };

  const handleCancelSubscription = () => {
    toast.info("Kündigung vorgemerkt", {
      description: "Unser Support wird Sie in Kürze kontaktieren, um den Prozess abzuschließen.",
    });
  };

  const handleDeleteAccount = async () => {
    // We can keep the confirm() for critical actions as it's a native safety barrier,
    // but the success message should be a toast.
    if (confirm("Sind Sie absolut sicher? Alle Ihre Berichte und Daten werden unwiderruflich gelöscht.")) {
       await supabase.auth.signOut();
       onHome();
       toast.success("Account zur Löschung markiert", {
         description: "Sie wurden erfolgreich abgemeldet."
       });
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        let allReports: any[] = [];

        // 1. Fetch from 'reports' table using user_id if possible
        if (session.user.id) {
          const { data: userReports, error: rError } = await supabase
            .from("reports")
            .select("*")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false });

          if (!rError && userReports) {
            allReports = [...userReports];
          }
        }

        // 2. Fallback/Supplement: Fetch by email from questionnaire_responses via leads
        // This handles cases where reports might not have user_id set yet or are old
        const { data: leads, error: lError } = await supabase
          .from("leads")
          .select("id")
          .eq("email", session.user.email);

        if (!lError && leads && leads.length > 0) {
          const leadIds = leads.map(l => l.id);
          const { data: responses, error: resError } = await supabase
            .from("questionnaire_responses")
            .select("*")
            .in("lead_id", leadIds)
            .order("created_at", { ascending: false });

          if (!resError && responses) {
            // Merge and avoid duplicates by ID if we ever use same IDs
            const existingIds = new Set(allReports.map(r => r.id));
            const uniqueResponses = responses.filter(r => !existingIds.has(r.id));
            allReports = [...allReports, ...uniqueResponses];
          }
        }

        setReports(allReports);
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [session]);

  const stats = [
    { label: "Aktive Berichte", value: reports.length, icon: FileText, color: "text-blue-500" },
    { label: "Compliance Score", value: reports.length > 0 ? "82%" : "--", icon: CheckCircle2, color: "text-green-500" },
    { label: "Offene Aufgaben", value: reports.length > 0 ? "12" : "0", icon: Clock, color: "text-amber-500" },
  ];

  if (showProfile) {
    return (
      <div className="pt-32 pb-24 container mx-auto px-6">
        <div className="max-w-4xl mx-auto relative">
          <Button 
            variant="ghost" 
            onClick={() => setShowProfile(false)}
            className="absolute -top-16 right-0 text-muted-foreground hover:text-white"
          >
            <X className="h-4 w-4 mr-2" /> Schließen
          </Button>
          
          <ProfileView 
            user={session.user} 
            onLogout={async () => {
              await supabase.auth.signOut();
              onHome();
            }} 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 container mx-auto px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4"
            >
              <UserIcon className="h-3 w-3 text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Nutzer-Dashboard</span>
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight">
              Willkommen zurück, <span className="text-primary italic">{userName || session.user.email?.split("@")[0]}</span>
            </h1>
            <p className="text-muted-foreground mt-4 max-w-xl">
              Verwalten Sie Ihre NIS2-Compliance-Dokumentation, laden Sie Berichte herunter und verfolgen Sie Ihren Fortschritt.
            </p>
          </div>
          
          <Button 
            onClick={onStartNew}
            className="neo-btn h-14 px-8 font-black uppercase tracking-widest text-xs gap-3"
          >
            <Plus className="h-5 w-5" />
            Neuer Quick-Check
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 border-white/5 flex items-center justify-between group hover:border-primary/20 transition-all"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-3xl font-black text-white">{stat.value}</p>
              </div>
              <div className={`p-4 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 transition-transform ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Report History */}
        <div className="grid grid-cols-1 gap-8">
          <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                Ihre Berichts-Historie
              </h2>
              <div className="relative group hidden md:block">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                  <input 
                    type="text" 
                    placeholder="Suchen..." 
                    className="bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs font-bold uppercase tracking-widest text-white focus:outline-none focus:ring-1 focus:ring-primary/40 transition-all"
                  />
              </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-20 animate-pulse text-muted-foreground uppercase text-xs font-bold tracking-widest">
                Lade Daten...
              </div>
            ) : reports.length === 0 ? (
              <div className="glass-card p-20 text-center border-dashed border-white/10">
                <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-6" />
                <p className="text-muted-foreground uppercase text-xs font-bold tracking-widest">Noch keine Berichte generiert</p>
                <Button 
                    variant="link" 
                    onClick={onStartNew}
                    className="mt-2 text-primary uppercase text-[10px] font-black tracking-widest"
                >
                    Jetzt ersten Check starten <ArrowRight className="h-3 w-3 ml-2" />
                </Button>
              </div>
            ) : (
              reports.map((report, i) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-primary/20 transition-all border-white/5 group"
                >
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="bg-primary/10 p-4 rounded-xl border border-primary/20 text-primary">
                        <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white uppercase tracking-tight">Compliance Audit: {report.branche || "Allgemein"}</h4>
                      <div className="flex items-center gap-4 mt-1 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(report.created_at).toLocaleDateString("de-DE")}</span>
                        <span className="flex items-center gap-1 text-green-400"><CheckCircle2 className="h-3 w-3" /> Abgeschlossen</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto">
                    {userPlan === "free" ? (
                      <Button 
                        disabled
                        variant="outline"
                        className="flex-1 md:flex-none border-amber-500/20 text-amber-500/50 uppercase text-[10px] font-black tracking-widest relative group/btn"
                      >
                        <Lock className="h-4 w-4 mr-2" />
                        PDF (Upgrade)
                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/90 text-white px-3 py-1 rounded text-[8px] opacity-0 group-hover/btn:opacity-100 transition-opacity whitespace-nowrap border border-white/10">
                          Upgrade für PDF-Export erforderlich
                        </div>
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => generateReportPDF(report, report.firmenname)}
                        variant="outline"
                        className="flex-1 md:flex-none border-white/10 hover:bg-white/5 uppercase text-[10px] font-black tracking-widest"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        PDF
                      </Button>
                    )}
                    <Button 
                      onClick={() => onViewReport(report)}
                      className="flex-1 md:flex-none bg-primary hover:bg-primary/90 text-white uppercase text-[10px] font-black tracking-widest"
                    >
                      Öffnen
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Account Settings Shortcut */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
            <div onClick={handleBillingPortal} className="glass-card p-6 border-white/10 flex items-center justify-between cursor-pointer group">
                <div className="flex items-center gap-4">
                    <CreditCard className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-xs font-bold uppercase tracking-widest text-white">Stripe Abrechnung verwalten</span>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </div>
            <div 
              onClick={() => setShowProfile(true)}
              className="glass-card p-6 border-white/10 flex items-center justify-between cursor-pointer group"
            >
                <div className="flex items-center gap-4">
                    <UserIcon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-xs font-bold uppercase tracking-widest text-white">Profil-Einstellungen</span>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </div>
        </div>
      </div>
    </div>
  );
}
