"use client";

import { useState, useMemo, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { QuestionnaireAnswers, Branche } from "@/lib/types";
import { getQuestionsForBranche, FOLLOWUP_QUESTIONS } from "@/lib/questionnaire-data";

interface FragebogenProps {
  branche: string;
  onComplete: (answers: QuestionnaireAnswers) => void;
}

export function Fragebogen({ branche, onComplete }: FragebogenProps) {
  const questions = useMemo(() => getQuestionsForBranche(branche), [branche]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [skippedQuestions, setSkippedQuestions] = useState<Set<string>>(new Set());
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const [showFollowup, setShowFollowup] = useState<string | null>(null);
  const [isLeadFormActive, setIsLeadFormActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leadInfo, setLeadInfo] = useState({ name: "", email: "", company: "" });
  const [dsgvoAccepted, setDsgvoAccepted] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);

  // Filter out skipped questions
  const activeQuestions = useMemo(
    () => questions.filter((q) => !skippedQuestions.has(q.id)),
    [questions, skippedQuestions]
  );

  const currentQuestion = activeQuestions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const progress = activeQuestions.length > 0 ? ((currentIndex + 1) / activeQuestions.length) * 100 : 0;

  // Get branch-specific overrides
  const brancheOverride = currentQuestion?.brancheOverrides?.[branche as Branche];
  const displayText = brancheOverride?.replaceText || currentQuestion?.text;
  const brancheHint = brancheOverride?.hint;

  // Handle answer selection
  const handleSingleSelect = useCallback(
    (value: string) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
      setActiveHint(null);
      setShowFollowup(null);

      // Check branching rules
      if (currentQuestion.branching) {
        for (const rule of currentQuestion.branching) {
          const triggers = Array.isArray(rule.triggerValue) ? rule.triggerValue : [rule.triggerValue];
          if (triggers.includes(value)) {
            if (rule.action === "show_hint" && rule.hint) {
              setActiveHint(rule.hint);
              if (rule.skipQuestionIds) {
                setSkippedQuestions((prev) => {
                  const next = new Set(prev);
                  rule.skipQuestionIds!.forEach((id) => next.add(id));
                  return next;
                });
              }
            }
            if (rule.action === "show_followup" && rule.followupQuestionId) {
              setShowFollowup(rule.followupQuestionId);
              if (rule.hint) setActiveHint(rule.hint);
            }
          }
        }
      }
    },
    [currentQuestion]
  );

  const handleMultiSelect = useCallback(
    (value: string) => {
      if (!currentQuestion) return;
      const current = (answers[currentQuestion.id] as string[]) || [];
      
      // Handle "nichts", "keinen", "weiss_nicht" as exclusive options
      const exclusiveOptions = ["nichts", "keinen", "weiss_nicht"];
      if (exclusiveOptions.includes(value)) {
        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: [value] }));
        return;
      }

      // Deselect exclusive options when selecting a normal option
      const filtered = current.filter((v) => !exclusiveOptions.includes(v));

      if (filtered.includes(value)) {
        setAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: filtered.filter((v) => v !== value),
        }));
      } else {
        setAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: [...filtered, value],
        }));
      }
    },
    [currentQuestion, answers]
  );

  const handleFollowupAnswer = useCallback(
    (followupId: string, value: string) => {
      setAnswers((prev) => ({ ...prev, [followupId]: value }));
    },
    []
  );

  const handleNext = useCallback(() => {
    setActiveHint(null);
    setShowFollowup(null);
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setIsLeadFormActive(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex, activeQuestions.length]);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError(null);
    if (!dsgvoAccepted) {
      setLeadError("Bitte stimmen Sie der Datenschutzerklärung zu, um fortzufahren.");
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      onComplete({ ...answers, ...leadInfo });
    }, 1200);
  };

  const handleBack = useCallback(() => {
    setActiveHint(null);
    setShowFollowup(null);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentIndex]);

  const isAnswered = useMemo(() => {
    if (!currentAnswer) return false;
    if (Array.isArray(currentAnswer)) return currentAnswer.length > 0;
    return currentAnswer !== "";
  }, [currentAnswer]);

  // Get current cluster info
  const currentCluster = currentQuestion?.cluster;
  const clusterLabel = currentQuestion?.clusterLabel;
  const clusterIcon = currentQuestion?.clusterIcon;

  // Detect cluster change
  const prevQuestion = currentIndex > 0 ? activeQuestions[currentIndex - 1] : null;
  const isNewCluster = !prevQuestion || prevQuestion.cluster !== currentCluster;

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-background">
      <div className="w-full max-w-2xl">
        {/* Premium Lead Form Overlay */}
        {isLeadFormActive && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/40 backdrop-blur-xl p-4 transition-all duration-500 animate-in fade-in">
            <Card className="w-full max-w-xl shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] border-primary/20 bg-card/90 overflow-hidden relative">
              
              {/* Decorative gradient blur */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[80px] rounded-full pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-accent/20 blur-[80px] rounded-full pointer-events-none" />

              <div className="grid grid-cols-1 md:grid-cols-5 h-full">
                {/* Visual Sidebar for Trust */}
                <div className="md:col-span-2 bg-secondary/30 p-8 border-r border-border/50 hidden md:block">
                  <h3 className="text-lg font-bold mb-6">Ihr Audit-Report umfasst:</h3>
                  <ul className="space-y-4 text-sm text-muted-foreground">
                    <li className="flex gap-3">
                      <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">✓</div>
                      <span>Vollständige NIS2 Risiko-Matrix</span>
                    </li>
                    <li className="flex gap-3">
                      <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">✓</div>
                      <span>Priorisierte To-Do Liste (§30)</span>
                    </li>
                    <li className="flex gap-3">
                      <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">✓</div>
                      <span>Vorbereiteter Auditor-Brief</span>
                    </li>
                    <li className="flex gap-3">
                      <div className="h-5 w-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center flex-shrink-0">✓</div>
                      <span>Branchen-Vergleich</span>
                    </li>
                  </ul>
                  
                  <div className="mt-12 pt-8 border-t border-border/50">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-10 w-10 rounded border bg-background flex items-center justify-center p-2">
                        <span className="text-[10px] font-bold text-center leading-none">100% DSGVO</span>
                      </div>
                      <div className="h-10 w-10 rounded border bg-background flex items-center justify-center p-2 text-primary">
                        <span className="text-[10px] font-bold text-center leading-none">Instant PDF</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Area */}
                <div className="md:col-span-3 p-8">
                  <CardHeader className="p-0 mb-6">
                    <CardTitle className="text-3xl font-extrabold tracking-tight">Analyse fertig!</CardTitle>
                    <CardDescription className="text-base">
                      Wo sollen wir Ihren fertigen Audit-Report hinsenden?
                    </CardDescription>
                  </CardHeader>
                  
                  <form onSubmit={handleLeadSubmit} className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="lead-name" className="text-xs font-bold uppercase tracking-wider opacity-60">Ihr Name</Label>
                      <input
                        id="lead-name"
                        required
                        className="flex h-12 w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        placeholder="z.B. Andreas Müller"
                        value={leadInfo.name}
                        onChange={(e) => setLeadInfo({ ...leadInfo, name: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="lead-email" className="text-xs font-bold uppercase tracking-wider opacity-60">Geschäftliche E-Mail</Label>
                      <input
                        id="lead-email"
                        type="email"
                        required
                        className="flex h-12 w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        placeholder="mueller@unternehmen.de"
                        value={leadInfo.email}
                        onChange={(e) => setLeadInfo({ ...leadInfo, email: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="lead-company" className="text-xs font-bold uppercase tracking-wider opacity-60">Unternehmen (Optional)</Label>
                      <input
                        id="lead-company"
                        className="flex h-12 w-full rounded-xl border border-input bg-background/50 px-4 py-2 text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                        placeholder="Ihre Firma GmbH"
                        value={leadInfo.company}
                        onChange={(e) => setLeadInfo({ ...leadInfo, company: e.target.value })}
                      />
                    </div>

                    {/* DSGVO Consent */}
                    <div className="flex items-start gap-3 pt-2">
                      <input
                        id="dsgvo-consent"
                        type="checkbox"
                        required
                        checked={dsgvoAccepted}
                        onChange={(e) => { setDsgvoAccepted(e.target.checked); setLeadError(null); }}
                        className="mt-1 h-4 w-4 cursor-pointer rounded border-input accent-primary flex-shrink-0"
                      />
                      <label htmlFor="dsgvo-consent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                        Ich stimme der{" "}
                        <a href="/datenschutz" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:opacity-80">
                          Datenschutzerklärung
                        </a>{" "}
                        zu. Meine Daten werden ausschließlich zur Report-Erstellung verwendet und nicht an Dritte weitergegeben.
                      </label>
                    </div>

                    {/* Inline Error */}
                    {leadError && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-xs text-red-300">
                        {leadError}
                      </div>
                    )}

                    <div className="pt-2">
                      <Button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full h-14 gradient-accent text-white rounded-xl text-lg font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-100 transition-all cursor-pointer"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin text-xl">◌</span> Bericht wird generiert...
                          </span>
                        ) : (
                          "🚀 Jetzt Gratis-Report abrufen"
                        )}
                      </Button>
                      <p className="text-[10px] text-muted-foreground mt-3 text-center">
                        🔒 SSL-verschlüsselt · DSGVO-konform · Kein Spam
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{clusterIcon}</span>
              <span className="text-sm font-medium text-muted-foreground">{clusterLabel}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {currentIndex + 1} / {activeQuestions.length}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full gradient-accent rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cluster change banner */}
        {isNewCluster && (
          <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10 animate-fade-in">
            <p className="text-sm font-medium text-primary">
              {clusterIcon} Neuer Bereich: {clusterLabel}
            </p>
          </div>
        )}

        {/* Question Card */}
        <Card className="border-border/50 shadow-lg animate-slide-up" key={currentQuestion.id}>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-xs">
                Frage {currentIndex + 1}
              </Badge>
              {currentQuestion.paragraph30 && (
                <Badge variant="secondary" className="text-xs">
                  §30 {currentQuestion.paragraph30}
                </Badge>
              )}
            </div>
            <CardTitle className="text-xl leading-relaxed">{displayText}</CardTitle>
            {currentQuestion.helpText && (
              <CardDescription className="text-sm mt-2">
                {currentQuestion.helpText}
              </CardDescription>
            )}
          </CardHeader>

          <CardContent>
            {/* Branch hint */}
            {brancheHint && (
              <Alert className="mb-4 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
                <AlertDescription className="text-sm">
                  💡 <strong>Branchenhinweis:</strong> {brancheHint}
                </AlertDescription>
              </Alert>
            )}

            {/* Single Select */}
            {currentQuestion.type === "single" && (
              <RadioGroup
                value={(currentAnswer as string) || ""}
                onValueChange={handleSingleSelect}
                className="space-y-2.5"
              >
                {currentQuestion.options.map((option) => (
                  <label
                    key={option.value}
                    htmlFor={`q-${currentQuestion.id}-${option.value}`}
                    className={`flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-secondary/50 ${
                      currentAnswer === option.value
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border/50"
                    }`}
                  >
                    <RadioGroupItem
                      value={option.value}
                      id={`q-${currentQuestion.id}-${option.value}`}
                    />
                    <Label
                      htmlFor={`q-${currentQuestion.id}-${option.value}`}
                      className="cursor-pointer text-sm font-normal flex-1"
                    >
                      {option.label}
                    </Label>
                  </label>
                ))}
              </RadioGroup>
            )}

            {/* Multi Select */}
            {currentQuestion.type === "multi" && (
              <div className="space-y-2.5">
                {currentQuestion.options.map((option) => {
                  const selected = Array.isArray(currentAnswer) && currentAnswer.includes(option.value);
                  return (
                    <button
                      key={option.value}
                      onClick={() => handleMultiSelect(option.value)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-secondary/50 text-left ${
                        selected ? "border-primary bg-primary/5 shadow-sm" : "border-border/50"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          selected ? "border-primary bg-primary" : "border-muted-foreground/30"
                        }`}
                      >
                        {selected && (
                          <svg className="w-3 h-3 text-primary-foreground" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </div>
                      <span className="text-sm font-normal flex-1">{option.label}</span>
                    </button>
                  );
                })}
                <p className="text-xs text-muted-foreground mt-2">Mehrfachauswahl möglich</p>
              </div>
            )}

            {/* Active Hint */}
            {activeHint && (
              <Alert className="mt-4 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30 animate-slide-up">
                <AlertDescription className="text-sm">{activeHint}</AlertDescription>
              </Alert>
            )}

            {/* Followup Question */}
            {showFollowup && FOLLOWUP_QUESTIONS[showFollowup] && (
              <div className="mt-4 p-4 rounded-lg bg-secondary/30 border border-border/50 animate-slide-up">
                <Label className="text-sm font-medium mb-3 block">
                  {FOLLOWUP_QUESTIONS[showFollowup].text}
                </Label>
                {FOLLOWUP_QUESTIONS[showFollowup].type === "text" ? (
                  <Textarea
                    value={(answers[showFollowup] as string) || ""}
                    onChange={(e) => handleFollowupAnswer(showFollowup, e.target.value)}
                    placeholder="Beschreiben Sie kurz, was passiert ist…"
                    maxLength={FOLLOWUP_QUESTIONS[showFollowup].maxLength}
                    className="mt-2"
                    rows={3}
                  />
                ) : (
                  <RadioGroup
                    value={(answers[showFollowup] as string) || ""}
                    onValueChange={(v) => handleFollowupAnswer(showFollowup, v)}
                    className="space-y-2 mt-2"
                  >
                    {FOLLOWUP_QUESTIONS[showFollowup].options?.map((opt) => (
                      <label
                        key={opt.value}
                        htmlFor={`followup-${opt.value}`}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all hover:bg-secondary/50 ${
                          answers[showFollowup] === opt.value
                            ? "border-primary bg-primary/5"
                            : "border-border/50"
                        }`}
                      >
                        <RadioGroupItem value={opt.value} id={`followup-${opt.value}`} />
                        <Label htmlFor={`followup-${opt.value}`} className="cursor-pointer text-sm font-normal">
                          {opt.label}
                        </Label>
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30">
              <Button
                variant="ghost"
                onClick={handleBack}
                disabled={currentIndex === 0}
                className="cursor-pointer"
              >
                ← Zurück
              </Button>
              <Button
                onClick={handleNext}
                disabled={!isAnswered}
                className="gradient-accent text-white border-0 px-8 cursor-pointer hover:opacity-90 transition-opacity"
              >
                {currentIndex === activeQuestions.length - 1 ? "📄 Report generieren" : "Weiter →"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
