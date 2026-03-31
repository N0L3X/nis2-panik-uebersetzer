"use client";

import { X, Lock, Mail } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  initialView?: "sign_in" | "sign_up";
}

export function AuthModal({ 
  isOpen, 
  onClose, 
  title = "Einloggen", 
  subtitle = "Sichern Sie Ihren Compliance-Bericht und erhalten Sie vollen Zugriff.",
  initialView = "sign_in" 
}: AuthModalProps) {
  const [view, setView] = useState<"sign_in" | "sign_up">(initialView);

  // Update view when initialView changes
  useEffect(() => {
    if (isOpen) {
      setView(initialView);
    }
  }, [isOpen, initialView]);

  // Close modal on escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200] flex items-center justify-center p-4"
          >
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md glass-card shadow-[0_0_100px_rgba(59,130,246,0.2)] flex flex-col p-8 relative"
            >
            {/* Close Button */}
            <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors">
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="bg-primary/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/30">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">
                {view === "sign_in" ? "Einloggen" : "Registrieren"}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {view === "sign_in" 
                  ? "Willkommen zurück! Bitte loggen Sie sich ein." 
                  : "Sichern Sie Ihren Compliance-Bericht und erhalten Sie vollen Zugriff."}
              </p>
            </div>

            {/* View Toggle */}
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl mb-8 border border-white/10">
              <button 
                onClick={() => setView("sign_in")}
                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${view === "sign_in" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
              >
                Einloggen
              </button>
              <button 
                onClick={() => setView("sign_up")}
                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${view === "sign_up" ? "bg-primary text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
              >
                Registrieren
              </button>
            </div>

            {/* Auth UI */}
            <div className="auth-container">
              <Auth
                key={view}
                supabaseClient={supabase}
                view={view}
                appearance={{
                  theme: ThemeSupa,
                  variables: {
                    default: {
                      colors: {
                        brand: "#3b82f6",
                        brandAccent: "#2563eb",
                        inputBackground: "rgba(255,255,255,0.05)",
                        inputText: "white",
                        inputBorder: "rgba(255,255,255,0.1)",
                        inputBorderFocus: "#3b82f6",
                        inputPlaceholder: "rgba(255,255,255,0.4)",
                      },
                      radii: {
                        borderRadiusButton: "12px",
                        inputBorderRadius: "12px",
                      },
                    },
                  },
                  className: {
                    button: "font-bold uppercase tracking-widest text-xs",
                    input: "glass border-white/10",
                    label: "text-xs font-bold text-muted-foreground uppercase mb-1 ml-1",
                  }
                }}
                localization={{
                  variables: {
                    sign_up: {
                      email_label: "E-Mail Addresse",
                      password_label: "Passwort",
                      button_label: "Kostenlos Registrieren",
                      link_text: "Bereits ein Konto? Jetzt einloggen",
                    },
                    sign_in: {
                      email_label: "E-Mail Addresse",
                      password_label: "Passwort",
                      button_label: "Einloggen",
                      link_text: "Noch kein Konto? Jetzt registrieren",
                    }
                  }
                }}
                providers={["github"]}
                redirectTo={typeof window !== "undefined" ? window.location.origin : ""}
              />
            </div>

            {/* Benefit List */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <ul className="space-y-3">
                {[
                  "Berichte dauerhaft speichern",
                  "PDF-Export freischalten",
                  "Experten-Support-Portal"
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                    <Mail className="h-3 w-3 text-primary" />
                    {benefit}
                  </li>
                ))}
              </ul>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
