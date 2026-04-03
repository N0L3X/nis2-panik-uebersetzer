"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, ShieldCheck, Zap, BarChart3, Clock, Lock, Globe, Award } from "lucide-react";
import { motion } from "framer-motion";
import { LegalModal } from "@/components/legal-modal";

import Image from "next/image";

interface LandingHeroProps {
  onStart: () => void;
}

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.8, ease: "easeOut" as any }
  })
};

export function LandingHero({ onStart }: LandingHeroProps) {
  const [legalModalOpen, setLegalModalOpen] = useState(false);

  return (
    <>
      <LegalModal isOpen={legalModalOpen} onClose={() => setLegalModalOpen(false)} />
      
      <div className="relative min-h-screen overflow-hidden flex items-center bg-slate-950">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] animate-pulse-soft" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px] animate-pulse-soft" style={{ animationDelay: "2s" }} />
      </div>

      <div className="container mx-auto px-4 relative z-10 py-20 mt-10">
        <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
          
          {/* Badge */}
          <motion.button 
            custom={0} initial="hidden" animate="visible" variants={fadeIn}
            onClick={() => setLegalModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/20 mb-10 group cursor-pointer transition-all hover:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-primary/80">
              § NIS2UmsuCG Ready · Professionelle Compliance in Sekunden
            </span>
          </motion.button>

          {/* Headline */}
          <motion.h1 
            custom={1} initial="hidden" animate="visible" variants={fadeIn}
            className="text-6xl md:text-9xl font-black tracking-tighter text-primary mb-8 leading-[0.85] uppercase"
          >
            VON PANIK ZU <br />
            <span className="text-white text-glow italic">COMPLIANCE.</span>
          </motion.h1>

          {/* Subheader */}
          <motion.p 
            custom={2} initial="hidden" animate="visible" variants={fadeIn}
            className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl leading-relaxed"
          >
            Der KI-Übersetzer, der Gesetzestexte in <span className="text-white font-medium">auditfähige Dokumente</span> verwandelt. <br />
            <span className="italic opacity-80 text-primary/90 font-semibold uppercase tracking-wider">Entwickelt von einem IHK Cybersecurity Advisor.</span>
          </motion.p>

          <motion.div 
            custom={3} initial="hidden" animate="visible" variants={fadeIn}
            className="flex flex-col sm:flex-row items-center gap-6 mb-16 w-full justify-center"
          >
            <Button
              size="lg"
              onClick={onStart}
              className="neo-btn h-16 px-12 text-xl group w-full sm:w-auto shadow-[0_0_30px_rgba(59,130,246,0.3)] transition-shadow hover:shadow-[0_0_50px_rgba(59,130,246,0.5)]"
              id="start-check-button"
            >
              <Zap className="mr-2 h-6 w-6 fill-current animate-pulse" />
              Kostenlosen Check starten
            </Button>
            <div className="flex flex-col items-start gap-1">
              <div className="flex items-center gap-3 text-muted-foreground/80 text-sm font-medium">
                <a 
                  href="https://badges.ihk-kompetenz.plus/assertion/d31c56f7-f129-491f-8996-f224433fe8b9?id=U2FsdGVkX18aN%207%20hgwRtHCHgAGjRdEATcyINjok5blWnjrN5WWRVxSxvxn1Jrk9" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="relative h-10 w-10 overflow-hidden rounded-full border border-primary/30 p-0.5 bg-white/5 hover:border-primary/60 transition-colors"
                >
                  <Image 
                    src="/ihk-badge.png" 
                    alt="IHK Cybersecurity Advisor" 
                    fill 
                    className="object-contain"
                  />
                </a>
                <div className="flex flex-col">
                  <span className="flex items-center gap-1.5 leading-none mb-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    100% DSGVO-konform
                  </span>
                  <span className="text-[10px] text-primary/70 uppercase font-black tracking-tighter">IHK Cyber Advisor Geprüft</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground/60 max-w-[200px] text-left">
                Sie erhalten den Report am Ende der Analyse bequem per E-Mail (*).
              </p>
            </div>
          </motion.div>

          {/* Trust indicators / Feature Cards */}
          <motion.div 
            custom={4} initial="hidden" animate="visible" variants={fadeIn}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl"
          >
            {[
              { icon: <Clock className="h-6 w-6 text-primary" />, title: "Turbo-Dokumentation", desc: "Vom Gesetzestext zum fertigen Report in unter 15 Minuten." },
              { icon: <ShieldCheck className="h-6 w-6 text-primary" />, title: "Rechtssicher", desc: "Expertengestützte Analyse basierend auf §30 NIS2UmsuCG." },
              { icon: <Award className="h-6 w-6 text-primary" />, title: "IHK Expertise", desc: "Methodik entwickelt und validiert durch einen IHK Cyber Advisor." },
            ].map((item, idx) => (
              <div 
                key={idx}
                className="glass-card p-6 text-left relative overflow-hidden group border-white/5"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full translate-x-8 translate-y-[-8px] group-hover:bg-primary/10 transition-colors" />
                <div className="mb-4 bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center border border-primary/20">
                  {item.icon}
                </div>
                <h3 className="text-primary font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </motion.div>

          {/* Social Proof / Certifications */}
          <motion.div 
            custom={5} initial="hidden" animate="visible" variants={fadeIn}
            className="mt-32 w-full pt-12"
          >
            <p className="text-center text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 mb-10">
              BASIEREND AUF INTERNATIONALEN STANDARDS & FACHEXPERTISE
            </p>
            <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 opacity-30 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
              <div className="flex items-center gap-2">
                <a 
                  href="https://badges.ihk-kompetenz.plus/assertion/d31c56f7-f129-491f-8996-f224433fe8b9?id=U2FsdGVkX18aN%207%20hgwRtHCHgAGjRdEATcyINjok5blWnjrN5WWRVxSxvxn1Jrk9" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="relative h-12 w-24 block hover:scale-110 transition-transform"
                >
                  <Image 
                    src="/ihk-badge.png" 
                    alt="IHK Cybersecurity Advisor" 
                    fill 
                    className="object-contain"
                  />
                </a>
              </div>
              <div className="flex items-center gap-2">
                < Award className="h-8 w-8" />
                <span className="font-bold text-lg tracking-tighter">ISO 27001</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-8 w-8" />
                <span className="font-bold text-lg tracking-tighter">BSI IT-GRUNDSCHUTZ</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="h-8 w-8" />
                <span className="font-bold text-lg tracking-tighter">TISAX READY</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-8 w-8" />
                <span className="font-bold text-lg tracking-tighter">DSGVO CERT</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
    </>
  );
}
