# ⚖️ NIS2-Panik-Übersetzer - SME Compliance SaaS
> **Automated NIS2UmsuCG impact analysis and audit-ready documentation for German SMEs.**

[![Framework: Next.js 15](https://img.shields.io/badge/Framework-Next.js%2015-black.svg)](https://nextjs.org/)
[![Backend: Supabase](https://img.shields.io/badge/Backend-Supabase-green.svg)](https://supabase.com/)
[![Compliance: NIS2](https://img.shields.io/badge/Compliance-NIS2UmsuCG-blue.svg)](https://www.bsi.bund.de/DE/Themen/Unternehmen-und-Organisationen/Information-Security-Regulation/NIS-2-Umsetzungsgesetz/nis-2-umsetzungsgesetz_node.html)
[![Branding: DC INFOSEC](https://img.shields.io/badge/Brand-DC%20INFOSEC-purple.svg)](https://github.com/N0L3X)

---

## 🌍 Overview / Übersicht

### English
The **NIS2-Panik-Übersetzer** is a high-speed compliance engine built to demystify complex cybersecurity legislation. It allows small and medium-sized enterprises (SMEs) to determine their involvement under the NIS2 directive and generate necessary risk management documentation within 15 minutes.

### Deutsch
Der **NIS2-Panik-Übersetzer** ist eine Hochgeschwindigkeits-Compliance-Engine, die komplexe Cybersicherheitsgesetze entmystifiziert. Kleine und mittlere Unternehmen (KMU) können damit in nur 15 Minuten ihre Betroffenheit gemäß NIS2-Richtlinie prüfen und die notwendige Risikomanagement-Dokumentation erstellen.

---

## 🚀 Technical Core / Technischer Kern

- **🛡️ Impact Engine:** Algorithmic determination of status (Essential vs. Important entities) based on §28 NIS2UmsuCG.
- **🤖 AI-Ready Prompts:** Structured LLM-context for generating audit-compliant internal security policies.
- **📑 Automated PDF Generation:** Direct export of readiness reports.
- **☁️ Modern Stack:** Built with Next.js 15 App Router, TypeScript, and Supabase for secure data handling.

---

## 🛠️ Repository Content / Inhalt

This repository showcases the core logic layer of the platform:
- `src/lib/betroffenheit.ts` - Legal logic implementation.
- `src/lib/pdf-generator.ts` - Document orchestration.
- `src/lib/prompts.ts` - AI Engineering for compliance text.

---
`Developed by DC INFOSEC | N0L3X`
