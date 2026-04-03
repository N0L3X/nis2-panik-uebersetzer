"use client";

import { useState, useCallback, useMemo } from "react";
import { LandingHero } from "@/components/landing-hero";
import { QuickCheck } from "@/components/quick-check";
import { BetroffenheitResult } from "@/components/betroffenheit-result";
import { Fragebogen } from "@/components/fragebogen";
import { ReportView } from "@/components/report-view";
import { GeneratingView } from "@/components/generating-view";
import { calculateRealRiskReport } from "@/lib/risk-engine";
import { AppStep, QuickCheckAnswers, Betroffenheit, QuestionnaireAnswers, GeneratedReport } from "@/lib/types";
import { berechneBetroffenheit } from "@/lib/betroffenheit";
import { supabase } from "@/lib/supabase";
import { useEffect } from "react";
import { AuthModal } from "@/components/auth-modal";
import { Pricing } from "@/components/pricing";
import { Navbar } from "@/components/navbar";
import { Dashboard } from "@/components/dashboard";
import { Session } from "@supabase/supabase-js";
import { Footer } from "@/components/footer";

export default function Home() {
  const [currentStep, setCurrentStep] = useState<AppStep>("landing");
  const [quickCheckAnswers, setQuickCheckAnswers] = useState<Partial<QuickCheckAnswers>>({});
  const [betroffenheit, setBetroffenheit] = useState<{
    betroffenheit: Betroffenheit;
    erklaerung: string;
    details: string[];
  } | null>(null);
  const [questionnaireAnswers, setQuestionnaireAnswers] = useState<QuestionnaireAnswers>({});
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [quickCheckId, setQuickCheckId] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<"sign_in" | "sign_up">("sign_in");
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  // Initialize Session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      // Admin Bypass for direct testing
      if (session?.user?.email === "admin@nis2-panik.de") {
        setCurrentStep("dashboard");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      // If we were waiting for auth to complete an action
      if (session) {
        if (pendingAction) {
          pendingAction();
          setPendingAction(null);
        }
        setIsAuthModalOpen(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [pendingAction]);

  // Handle local session id for anonymous leads
  useEffect(() => {
    let sId = localStorage.getItem("nis2_session_id");
    if (!sId) {
      sId = crypto.randomUUID();
      localStorage.setItem("nis2_session_id", sId);
    }
    setSessionId(sId);
  }, []);

  const handleStartQuickCheck = useCallback(() => {
    setCurrentStep("quick-check");
  }, []);

  const handleQuickCheckComplete = useCallback(async (answers: QuickCheckAnswers) => {
    setQuickCheckAnswers(answers);
    const result = berechneBetroffenheit(answers);
    setBetroffenheit(result);
    setCurrentStep("result-betroffenheit");

    // Persist to Supabase
    try {
      const { data, error } = await supabase
        .from("quick_checks")
        .insert({
          session_id: sessionId,
          branche: answers.branche,
          mitarbeiter: answers.mitarbeiter,
          umsatz: answers.umsatz,
          zulieferer_kritis: answers.zulieferer_kritis,
          isb_vorhanden: answers.isb_vorhanden,
          betroffenheit: result.betroffenheit,
        })
        .select()
        .single();

      if (error) throw error;
      if (data) setQuickCheckId(data.id);
    } catch (err) {
      console.error("Error saving quick check:", err);
    }
  }, [sessionId]);

  const handleStartFragebogen = useCallback(() => {
    if (!session) {
      setPendingAction(() => () => setCurrentStep("fragebogen"));
      setIsAuthModalOpen(true);
    } else {
      setCurrentStep("fragebogen");
    }
  }, [session]);

  const handleFragebogenComplete = useCallback(async (allData: QuestionnaireAnswers) => {
    setCurrentStep("generating");
    
    // Maintain the "Wow"-Effect but overlay it with the real AI call
    const startTime = Date.now();

    setQuestionnaireAnswers(allData);
    const { name, email, company, ...answersOnly } = allData as any;

    try {
      // 1. Call the real AI Evaluation API (Gemini)
      const aiResponse = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quickCheckAnswers: {
            ...quickCheckAnswers,
            firmenname: company || quickCheckAnswers.firmenname
          },
          betroffenheit: betroffenheit?.betroffenheit || "wichtig",
          questionnaireAnswers: answersOnly,
          sessionId,
          userId: session?.user?.id
        }),
      });

      if (!aiResponse.ok) throw new Error("AI Generation failed");
      const generatedReport = await aiResponse.json();
      
      // Ensure the "Generating" animation shows for at least 3 seconds
      const elapsed = Date.now() - startTime;
      if (elapsed < 3000) {
        await new Promise(resolve => setTimeout(resolve, 3000 - elapsed));
      }

      setReport(generatedReport);

      // 2. Save lead info (Legacy/Backup - mostly handled by generate-report now but keep for lead table sync)
      await fetch("/api/save-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadInfo: { name, email, company },
          quickCheckAnswers,
          answers: answersOnly,
          reportData: generatedReport,
          idData: { 
            sessionId, 
            quickCheckId,
            userId: session?.user?.id
          }
        }),
      });

      setCurrentStep("report");
    } catch (err: any) {
      console.error("Error in real AI report flow:", err);
      // Fallback to local calculation if AI fails, so the user isn't stuck
      const fallbackReport = calculateRealRiskReport(
        quickCheckAnswers as QuickCheckAnswers,
        betroffenheit?.betroffenheit || "wichtig",
        answersOnly
      );
      setReport(fallbackReport);
      setCurrentStep("report");
    }
  }, [sessionId, quickCheckId, quickCheckAnswers, betroffenheit, session]);

  const handleBackToLanding = useCallback(() => {
    setCurrentStep("landing");
    setQuickCheckAnswers({});
    setBetroffenheit(null);
    setQuestionnaireAnswers({});
    setReport(null);
  }, []);

  const handleOpenReportFromHistory = useCallback((savedResponse: any) => {
    // If the report already has AI-generated data (from Supabase), use it directly
    if (savedResponse.risiko_matrix && savedResponse.nis2_check) {
      const restoredReport: GeneratedReport = {
        meta: savedResponse.meta || { betroffenheit: savedResponse.betroffenheit, branche: savedResponse.branche },
        is_richtlinie: savedResponse.is_richtlinie,
        risiko_matrix: savedResponse.risiko_matrix,
        todo_liste: savedResponse.todo_liste,
        nis2_check: savedResponse.nis2_check,
        auditor_brief: savedResponse.auditor_brief,
      };
      setReport(restoredReport);
      setCurrentStep("report");
      return;
    }

    // Fallback: Generate locally if no AI data stored
    const fallbackReport = calculateRealRiskReport(
      {
        branche: savedResponse.branche,
        firmenname: savedResponse.firmenname || "Ihr Unternehmen",
        mitarbeiter: savedResponse.answers?.mitarbeiter || "50-149",
        umsatz: savedResponse.answers?.umsatz || "2-10mio",
        zulieferer_kritis: savedResponse.answers?.zulieferer_kritis || "nein",
        isb_vorhanden: savedResponse.answers?.isb_vorhanden || "nein"
      },
      savedResponse.betroffenheit || "wichtig",
      savedResponse.answers
    );
    setReport(fallbackReport);
    setCurrentStep("report");
  }, []);

  const progress = useMemo(() => {
    switch (currentStep) {
      case "landing": return 0;
      case "quick-check": return 20;
      case "result-betroffenheit": return 35;
      case "fragebogen": return 60;
      case "generating": return 85;
      case "report": return 100;
      default: return 0;
    }
  }, [currentStep]);

  return (
    <main className="min-h-screen pb-20">
      <Navbar 
        session={session}
        onLogin={() => {
          setAuthView("sign_in");
          setIsAuthModalOpen(true);
        }}
        onSignUp={() => {
          setAuthView("sign_up");
          setIsAuthModalOpen(true);
        }}
        onDashboard={() => setCurrentStep("dashboard")}
        onHome={handleBackToLanding}
      />

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialView={authView}
      />

      {currentStep !== "landing" && currentStep !== "dashboard" && (
        <div className="fixed top-20 left-0 right-0 z-50 h-1 bg-muted">
          <div
            className="h-full gradient-accent transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="pt-20">
        {currentStep === "landing" && (
          <>
            <LandingHero onStart={handleStartQuickCheck} />
            <Pricing />
          </>
        )}

        {currentStep === "dashboard" && session && (
          <Dashboard 
            session={session}
            onStartNew={handleStartQuickCheck}
            onViewReport={handleOpenReportFromHistory}
            onHome={handleBackToLanding}
          />
        )}

        {currentStep === "quick-check" && (
          <QuickCheck onComplete={handleQuickCheckComplete} />
        )}

      {currentStep === "result-betroffenheit" && betroffenheit && (
        <BetroffenheitResult
          result={betroffenheit}
          quickCheckAnswers={quickCheckAnswers as QuickCheckAnswers}
          onContinue={handleStartFragebogen}
          onBack={handleBackToLanding}
        />
      )}

      {currentStep === "fragebogen" && (
        <Fragebogen
          branche={quickCheckAnswers.branche || "sonstiges"}
          onComplete={handleFragebogenComplete}
        />
      )}

      {currentStep === "generating" && (
        <GeneratingView />
      )}

      {currentStep === "report" && report && (
        <ReportView
          report={report}
          firmenname={quickCheckAnswers.firmenname}
          session={session}
          onLogin={() => {
            setAuthView("sign_up");
            setIsAuthModalOpen(true);
          }}
          onBack={session ? () => setCurrentStep("dashboard") : handleBackToLanding}
        />
      )}
      </div>
      <Footer />
    </main>
  );
}
