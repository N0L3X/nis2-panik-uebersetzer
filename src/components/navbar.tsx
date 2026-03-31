"use client";

import { motion } from "framer-motion";
import { Lock, User, LogOut, LayoutDashboard, ShieldCheck, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

interface NavbarProps {
  session: Session | null;
  onLogin: () => void;
  onSignUp: () => void;
  onDashboard: () => void;
  onHome: () => void;
}

export function Navbar({ session, onLogin, onSignUp, onDashboard, onHome }: NavbarProps) {
  const handleLogout = async () => {
    await supabase.auth.signOut();
    onHome();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] border-b border-white/5 bg-slate-950 backdrop-blur-xl transition-all">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <div 
          onClick={onHome}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="bg-primary/20 p-2 rounded-xl border border-primary/30 group-hover:border-primary/50 transition-all">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <span className="text-xl font-black text-primary uppercase tracking-tighter">NIS2</span>
            <span className="text-lg font-bold text-muted-foreground uppercase ml-1 opacity-50">Übersetzer</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {!session ? (
            <>
              <Button 
                variant="ghost" 
                onClick={onLogin}
                className="text-muted-foreground hover:text-white font-bold uppercase tracking-widest text-[10px]"
              >
                Einloggen
              </Button>
              <Button 
                onClick={onSignUp}
                className="neo-btn h-10 px-6 font-black uppercase tracking-widest text-[10px]"
              >
                Kostenlos Starten
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="ghost" 
                onClick={onDashboard}
                className="flex items-center gap-2 text-muted-foreground hover:text-white font-bold uppercase tracking-widest text-[10px]"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
              
              {session.user.email === "admin@nis2-panik.de" && (
                <Button 
                  variant="ghost" 
                  onClick={onDashboard}
                  className="flex items-center gap-2 text-primary hover:text-primary-foreground font-black uppercase tracking-widest text-[10px] border border-primary/20 bg-primary/5 px-3 py-1 rounded-lg"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin-Modus
                </Button>
              )}
              
              <div className="h-4 w-px bg-white/10 mx-2" />

              <div className="flex items-center gap-3 pl-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-black text-xs uppercase">
                    {session.user.email?.[0] || <User className="h-3 w-3" />}
                </div>
                <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={handleLogout}
                    title="Abmelden"
                    className="text-muted-foreground hover:text-red-400 transition-colors"
                >
                    <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden">
            <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6 text-white" />
            </Button>
        </div>
      </div>
    </nav>
  );
}
