// ═══════════════════════════════════════════════════
// NIS2-Panik-Übersetzer – Core Type Definitions
// ═══════════════════════════════════════════════════

export type Branche =
  | "it_tk"
  | "produktion"
  | "handwerk"
  | "logistik"
  | "gesundheit"
  | "kanzlei"
  | "energie"
  | "lebensmittel"
  | "sonstiges";

export type Mitarbeiter = "<10" | "10-49" | "50-149" | "150-249" | ">=250";
export type Umsatz = "<2mio" | "2-10mio" | "10-50mio" | ">50mio";
export type ZuliefererKritis = "ja_direkt" | "ja_indirekt" | "nein" | "weiss_nicht";
export type ISBVorhanden = "isb_isms" | "isb_kein_isms" | "nein" | "dsb_reicht";
export type Betroffenheit = "wesentlich" | "wichtig" | "lieferkette" | "nicht_betroffen";

export interface QuickCheckAnswers {
  branche: Branche;
  mitarbeiter: Mitarbeiter;
  umsatz: Umsatz;
  zulieferer_kritis: ZuliefererKritis;
  isb_vorhanden: ISBVorhanden;
  firmenname?: string;
}

export type AnswerType = "single" | "multi" | "text";

export interface QuestionOption {
  value: string;
  label: string;
  hint?: string;
}

export interface BranchingRule {
  triggerValue: string | string[];
  action: "show_hint" | "show_followup" | "skip_questions" | "set_risk";
  hint?: string;
  followupQuestionId?: string;
  skipQuestionIds?: string[];
  riskLevel?: "critical" | "high" | "medium";
}

export interface Question {
  id: string;
  cluster: string;
  clusterLabel: string;
  clusterIcon: string;
  text: string;
  helpText?: string;
  type: AnswerType;
  options: QuestionOption[];
  branching?: BranchingRule[];
  brancheOverrides?: Partial<Record<Branche, {
    hidden?: boolean;
    hint?: string;
    additionalOptions?: QuestionOption[];
    replaceText?: string;
  }>>;
  paragraph30?: string;
}

export interface FollowupQuestion {
  id: string;
  parentId: string;
  text: string;
  type: AnswerType;
  options?: QuestionOption[];
  maxLength?: number;
}

export interface QuestionnaireAnswers {
  [questionId: string]: string | string[];
}

// ── Report Types ──

export interface RiskEntry {
  id: string;
  titel: string;
  beschreibung: string;
  wahrscheinlichkeit: number;
  wahrscheinlichkeit_begruendung: string;
  auswirkung: number;
  auswirkung_begruendung: string;
  risikowert: number;
  kategorie: "KRITISCH" | "HOCH" | "MITTEL" | "NIEDRIG";
  paragraph_30_bezug: string;
  massnahme: string;
  aufwand: "GERING" | "MITTEL" | "HOCH";
}

export interface TodoEntry {
  prioritaet: "SOFORT" | "BALD" | "MITTELFRISTIG";
  massnahme: string;
  zeitaufwand: string;
  selbst_machbar: "ja" | "mit_anleitung" | "extern";
  kosten: string;
  bezug_risiko_ids: string[];
}

export interface NIS2Check {
  nr: number;
  titel: string;
  status: "ERFÜLLT" | "TEILWEISE" | "NICHT_ERFÜLLT";
  begruendung: string;
  gap: string | null;
  quick_fix: string | null;
}

export interface GeneratedReport {
  id?: string;
  meta: {
    generiert_am: string;
    tool_version: string;
    betroffenheit: Betroffenheit;
    branche: string;
    disclaimer: string;
    firmenname?: string;
    contact_email?: string;
    pdf_exported?: boolean;
    pdf_url?: string;
    tier?: string;
  };
  is_richtlinie: {
    titel: string;
    version: string;
    inhalt: string;
  };
  risiko_matrix: {
    zusammenfassung: string;
    gesamt_risiko_score: number;
    risiken: RiskEntry[];
  };
  todo_liste: {
    sofort: TodoEntry[];
    bald: TodoEntry[];
    mittelfristig: TodoEntry[];
  };
  nis2_check: {
    erfuellt: number;
    teilweise: number;
    nicht_erfuellt: number;
    massnahmen: NIS2Check[];
  };
  auditor_brief: {
    inhalt: string;
  };
}

// ── App State ──

export type AppStep = "landing" | "quick-check" | "result-betroffenheit" | "fragebogen" | "generating" | "report" | "dashboard";

export interface AppState {
  currentStep: AppStep;
  quickCheckAnswers: Partial<QuickCheckAnswers>;
  betroffenheit: Betroffenheit | null;
  questionnaireAnswers: QuestionnaireAnswers;
  currentQuestionIndex: number;
  report: GeneratedReport | null;
  isLoading: boolean;
}
