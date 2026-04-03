"use client";

import Link from "next/link";
import { Shield, Lock, Mail, Globe, ExternalLink, Award, FileText, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 border-t border-white/5 pt-20 pb-10 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-primary/5 blur-[100px] pointer-events-none" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Logo & Mission */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-black tracking-tighter text-white uppercase">
                NIS2 <span className="text-primary italic">Panik-Übersetzer</span>
              </span>
            </div>
            <p className="text-muted-foreground max-w-md leading-relaxed mb-8">
              Wir transformieren komplexe regulatorische Anforderungen in klare, 
              automatisierte Compliance-Abläufe. Entwickelt für deutsche Unternehmen, 
              die Sicherheit ohne Bürokratie-Wahnsinn wollen.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">DSGVO Konform</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <Lock className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">SSL Verschlüsselt</span>
              </div>
              <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <a 
                  href="https://badges.ihk-kompetenz.plus/assertion/d31c56f7-f129-491f-8996-f224433fe8b9?id=U2FsdGVkX18aN%207%20hgwRtHCHgAGjRdEATcyINjok5blWnjrN5WWRVxSxvxn1Jrk9" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="relative h-5 w-10 block hover:scale-110 transition-transform"
                >
                  <Image 
                    src="/ihk-badge.png" 
                    alt="IHK Cybersecurity Advisor" 
                    fill 
                    className="object-contain grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all"
                  />
                </a>
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">IHK Cyber Advisor</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Produkt</h4>
            <ul className="space-y-4">
              <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">NIS2 Quick-Check</Link></li>
              <li><Link href="/#pricing" className="text-muted-foreground hover:text-primary transition-colors text-sm">Preise & Pläne</Link></li>
              <li><Link href="/admin/reports" className="text-muted-foreground hover:text-primary transition-colors text-sm">Admin Bereich</Link></li>
              <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">Kunden Login</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-bold mb-6 uppercase tracking-widest text-xs">Rechtliches</h4>
            <ul className="space-y-4">
              <li><Link href="/impressum" className="text-muted-foreground hover:text-primary transition-colors text-sm">Impressum</Link></li>
              <li><Link href="/datenschutz" className="text-muted-foreground hover:text-primary transition-colors text-sm">Datenschutzerklärung</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm opacity-50">AGB (Bald verfügbar)</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm opacity-50">Haftungsausschluss</Link></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/5 to-transparent mb-10" />

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-muted-foreground text-xs font-medium">
            © {currentYear} NIS2 Panik-Übersetzer. Alle Rechte vorbehalten. Eine Marke der Antigravity Agentur.
          </div>
          
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-muted-foreground/60 text-[10px] font-bold uppercase tracking-widest">
              < Globe className="h-3 w-3" />
              Deutsch (DE)
            </div>
            <div className="flex items-center gap-4">
              <a 
                href="https://badges.ihk-kompetenz.plus/assertion/d31c56f7-f129-491f-8996-f224433fe8b9?id=U2FsdGVkX18aN%207%20hgwRtHCHgAGjRdEATcyINjok5blWnjrN5WWRVxSxvxn1Jrk9" 
                target="_blank" 
                rel="noopener noreferrer"
                className="relative h-6 w-12 grayscale opacity-40 hover:opacity-100 hover:grayscale-0 transition-all"
              >
                <Image 
                  src="/ihk-badge.png" 
                  alt="IHK" 
                  fill 
                  className="object-contain"
                />
              </a>
              <div className="text-muted-foreground/60 text-[10px] font-bold uppercase tracking-widest">
                HOSTED IN GERMANY
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
