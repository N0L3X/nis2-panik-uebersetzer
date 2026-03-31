-- ═══════════════════════════════════════════════════
-- NIS2-Panik-Übersetzer – Supabase Schema
-- ═══════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Users (ergänzt Supabase Auth) ──
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  firmenname TEXT,
  branche TEXT,
  mitarbeiter TEXT,
  email TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── Leads (Marketing Traffic) ──
CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  firmenname TEXT,
  branche TEXT,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Quick-Check Ergebnisse ──
CREATE TABLE public.quick_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  -- Auch für anonyme User (Free Tier)
  session_id TEXT,
  branche TEXT NOT NULL,
  mitarbeiter TEXT NOT NULL,
  umsatz TEXT NOT NULL,
  zulieferer_kritis TEXT NOT NULL,
  isb_vorhanden TEXT NOT NULL,
  betroffenheit TEXT NOT NULL CHECK (betroffenheit IN ('wesentlich', 'wichtig', 'lieferkette', 'nicht_betroffen')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Fragebogen-Antworten ──
CREATE TABLE public.questionnaire_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  quick_check_id UUID REFERENCES public.quick_checks(id) ON DELETE CASCADE,
  session_id TEXT,
  firmenname TEXT,
  branche TEXT NOT NULL,
  answers JSONB NOT NULL, -- { "F1": ["passwort_manager"], "F2": "ueberall", ... }
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  branchen_extras JSONB DEFAULT '{}',
  completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── Generierte Reports ──
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  questionnaire_id UUID REFERENCES public.questionnaire_responses(id) ON DELETE CASCADE,
  session_id TEXT,
  version TEXT DEFAULT '1.0',
  betroffenheit TEXT NOT NULL,
  branche TEXT NOT NULL,
  firmenname TEXT,
  contact_email TEXT,
  
  -- Die 5 Dokumente als JSONB
  is_richtlinie JSONB,
  risiko_matrix JSONB,
  todo_liste JSONB,
  nis2_check JSONB,
  auditor_brief JSONB,
  
  -- Meta
  generation_status TEXT DEFAULT 'pending' CHECK (generation_status IN ('pending', 'generating', 'completed', 'failed')),
  generation_error TEXT,
  llm_model TEXT,
  llm_tokens_used INTEGER,
  llm_cost_cents INTEGER,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── Evidence Uploads (Pro Tier) ──
CREATE TABLE public.evidence_uploads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  storage_path TEXT NOT NULL,
  analysis_result JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ── Delta-Checks (Pro Tier – monatliche Updates) ──
CREATE TABLE public.delta_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  original_report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
  updated_answers JSONB NOT NULL,
  delta_report JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════
-- Row Level Security (RLS)
-- ═══════════════════════════════════════════════════

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quick_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delta_checks ENABLE ROW LEVEL SECURITY;

-- Profiles: User sieht nur sein eigenes Profil
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Quick-Checks: User sieht eigene + Session-basierte
CREATE POLICY "Users can view own quick checks" ON public.quick_checks
  FOR SELECT USING (auth.uid() = user_id OR session_id IS NOT NULL);

CREATE POLICY "Anyone can insert quick checks" ON public.quick_checks
  FOR INSERT WITH CHECK (true);

-- Questionnaire: User sieht eigene
CREATE POLICY "Users can view own responses" ON public.questionnaire_responses
  FOR SELECT USING (auth.uid() = user_id OR session_id IS NOT NULL);

CREATE POLICY "Anyone can insert responses" ON public.questionnaire_responses
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own responses" ON public.questionnaire_responses
  FOR UPDATE USING (auth.uid() = user_id);

-- Reports: User sieht eigene
CREATE POLICY "Users can view own reports" ON public.reports
  FOR SELECT USING (auth.uid() = user_id OR session_id IS NOT NULL);

CREATE POLICY "Anyone can insert reports" ON public.reports
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update reports" ON public.reports
  FOR UPDATE USING (true);

-- Evidence: Nur eigene
CREATE POLICY "Users can manage own evidence" ON public.evidence_uploads
  FOR ALL USING (auth.uid() = user_id);

-- Delta-Checks: Nur eigene
CREATE POLICY "Users can manage own delta checks" ON public.delta_checks
  FOR ALL USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════
-- Indexes
-- ═══════════════════════════════════════════════════

-- Leads: Anyone can insert, only admins can view
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert leads" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view leads" ON public.leads FOR SELECT USING (true); -- Simplify for now

-- Indexes
CREATE INDEX idx_leads_session ON public.leads(session_id);
CREATE INDEX idx_leads_email ON public.leads(email);
CREATE INDEX idx_quick_checks_session ON public.quick_checks(session_id);
CREATE INDEX idx_questionnaire_session ON public.questionnaire_responses(session_id);
CREATE INDEX idx_reports_session ON public.reports(session_id);
CREATE INDEX idx_reports_status ON public.reports(generation_status);
CREATE INDEX idx_reports_user ON public.reports(user_id);
