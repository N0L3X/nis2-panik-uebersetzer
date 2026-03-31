"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { motion, AnimatePresence } from "framer-motion";
import { QuickCheckAnswers } from "@/lib/types";
import {
  BRANCHEN_OPTIONS,
  MITARBEITER_OPTIONS,
  UMSATZ_OPTIONS,
  ZULIEFERER_OPTIONS,
  ISB_OPTIONS,
} from "@/lib/questionnaire-data";
import { ChevronRight, ChevronLeft, Zap } from "lucide-react";

interface QuickCheckProps {
  onComplete: (answers: QuickCheckAnswers) => void;
}

const STEPS = [
  {
    key: "branche",
    title: "In welcher Branche sind Sie tätig?",
    subtitle: "Wählen Sie den Bereich, der am besten auf Ihr Kerngeschäft zutrifft.",
    options: BRANCHEN_OPTIONS,
    icon: "🏢",
  },
  {
    key: "mitarbeiter",
    title: "Mitarbeiteranzahl",
    subtitle: "Alle Beschäftigten inklusive Teilzeitkräfte und Geschäftsführer.",
    options: MITARBEITER_OPTIONS,
    icon: "👥",
  },
  {
    key: "umsatz",
    title: "Jahresumsatz / Bilanzsumme",
    subtitle: "Grober Durchschnitt der letzten zwei Geschäftsjahre.",
    options: UMSATZ_OPTIONS,
    icon: "💶",
  },
  {
    key: "zulieferer_kritis",
    title: "KRITIS-Lieferkette",
    subtitle: "Sind Sie direkter Zulieferer für Sektoren wie Energie, Gesundheit oder Finanzen?",
    options: ZULIEFERER_OPTIONS,
    icon: "🔗",
  },
  {
    key: "isb_vorhanden",
    title: "Sicherheitsstatus",
    subtitle: "Gibt es bereits einen ISB oder ein aktives Sicherheits-Managementsystem?",
    options: ISB_OPTIONS,
    icon: "🛡️",
  },
] as const;

export function QuickCheck({ onComplete }: QuickCheckProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuickCheckAnswers>>({});
  const [firmenname, setFirmenname] = useState("");

  const step = STEPS[currentStep];
  const currentValue = answers[step.key as keyof QuickCheckAnswers] || "";

  const handleSelect = (value: string) => {
    setAnswers((prev) => ({ ...prev, [step.key]: value }));
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete({
        ...answers,
        firmenname: firmenname || undefined,
      } as QuickCheckAnswers);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl relative">
        
        {/* Animated Progress Bar */}
        <div className="absolute -top-10 left-0 w-full h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-primary shadow-[0_0_15px_rgba(59,130,246,0.6)]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 50 }}
          />
        </div>

        <div className="flex items-center justify-between mb-8">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/80">Step {currentStep + 1} of {STEPS.length}</span>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 italic">Algorithm v4.2</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4, ease: "circOut" }}
          >
            <div className="glass-card p-1">
              <div className="bg-background/40 backdrop-blur-3xl rounded-[calc(var(--radius-lg)-4px)] p-8 md:p-12">
                
                {/* Step Content */}
                <div className="mb-10">
                  <div className="text-5xl mb-6 p-4 bg-primary/10 w-fit rounded-2xl border border-primary/20 shadow-inner">
                    {step.icon}
                  </div>
                  <h2 className="text-3xl md:text-4xl font-black tracking-tighter text-white mb-4 leading-none uppercase">
                    {step.title}
                  </h2>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    {step.subtitle}
                  </p>
                </div>

                {/* Firmenname Enhancement */}
                {currentStep === 0 && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mb-10 space-y-2"
                  >
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">
                      Unternehmensidentifikation (Optional)
                    </Label>
                    <input
                      type="text"
                      value={firmenname}
                      onChange={(e) => setFirmenname(e.target.value)}
                      placeholder="Name Ihrer Organisation..."
                      className="w-full h-14 px-5 rounded-xl border border-white/5 bg-white/5 text-white placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-lg"
                    />
                  </motion.div>
                )}

                {/* Options Grid */}
                <RadioGroup
                  value={currentValue as string}
                  onValueChange={handleSelect}
                  className="grid grid-cols-1 gap-4"
                >
                  {step.options.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={`option-${option.value}`}
                      className={`group flex items-center gap-4 p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                        currentValue === option.value
                          ? "border-primary bg-primary/10 shadow-[0_0_20px_rgba(59,130,246,0.1)]"
                          : "border-white/5 bg-white/5 hover:bg-white/[0.08]"
                      }`}
                    >
                      <RadioGroupItem value={option.value} id={`option-${option.value}`} className="border-white/20" />
                      <span className={`text-lg transition-colors ${currentValue === option.value ? "text-white font-bold" : "text-muted-foreground"}`}>
                        {option.label}
                      </span>
                    </label>
                  ))}
                </RadioGroup>

                {/* Navigation Buttons */}
                <div className="flex items-center justify-between mt-12 pt-10 border-t border-white/5">
                  <Button
                    variant="ghost"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    className="h-14 px-6 gap-2 text-muted-foreground hover:text-white transition-colors disabled:opacity-0"
                  >
                    <ChevronLeft className="h-5 w-5" />
                    Zurück
                  </Button>
                  
                  <Button
                    onClick={handleNext}
                    disabled={!currentValue}
                    className="neo-btn h-14 px-10 text-lg shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                  >
                    {currentStep === STEPS.length - 1 ? (
                      <>
                        <Zap className="h-5 w-5 fill-current" />
                        Auswertung starten
                      </>
                    ) : (
                      <>
                        Weiter
                        <ChevronRight className="h-5 w-5" />
                      </>
                    )}
                  </Button>
                </div>

              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
