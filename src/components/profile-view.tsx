"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  User as UserIcon, 
  Mail, 
  Lock, 
  Shield, 
  CreditCard, 
  Trash2, 
  ChevronRight,
  LogOut,
  Settings2,
  Building2,
  Users2,
  Briefcase
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface ProfileViewProps {
  user: User;
  onLogout: () => void;
}

interface ProfileRecord {
  vorname: string;
  nachname: string;
  firmenname: string;
  branche: string;
  mitarbeiter: string;
  plan?: string;
}

export function ProfileView({ user, onLogout }: ProfileViewProps) {
  const [profile, setProfile] = useState<ProfileRecord>({
    vorname: "",
    nachname: "",
    firmenname: "",
    branche: "",
    mitarbeiter: ""
  });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    async function getProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('vorname, nachname, firmenname, branche, mitarbeiter, plan')
        .eq('id', user.id)
        .single();

      if (data) {
        setProfile({
          vorname: data.vorname || "",
          nachname: data.nachname || "",
          firmenname: data.firmenname || "",
          branche: data.branche || "",
          mitarbeiter: data.mitarbeiter || "",
          plan: data.plan || "free"
        });
      }
    }
    getProfile();
  }, [user.id]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const { error } = await supabase
      .from('profiles')
      .update({
        vorname: profile.vorname,
        nachname: profile.nachname,
        firmenname: profile.firmenname,
        branche: profile.branche,
        mitarbeiter: profile.mitarbeiter,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    setIsSaving(false);

    if (error) {
      toast.error("Fehler beim Speichern des Profils.");
    } else {
      toast.success("Profil erfolgreich aktualisiert.");
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error("Passwort muss mindestens 6 Zeichen lang sein.");
      return;
    }

    setIsUpdating(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setIsUpdating(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Passwort erfolgreich aktualisiert.");
      setNewPassword("");
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = confirm("Möchten Sie Ihren Account wirklich unwiderruflich löschen? Alle Daten gehen verloren.");
    if (!confirmed) return;
    
    toast.error("Account-Löschung ist aktuell nur über den Support möglich.");
  };

  const nameInitial = profile.vorname?.[0] || user.email?.[0] || "U";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-8"
    >
      {/* Sidebar Info */}
      <div className="space-y-6">
        <Card className="glass-card overflow-hidden border-white/5">
          <div className="h-32 bg-gradient-to-br from-primary/30 via-purple-600/20 to-accent/20 relative">
            <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
          </div>
          <CardContent className="relative pt-0 flex flex-col items-center">
            <div className="relative -mt-16 mb-4 group">
              <div className="h-32 w-32 rounded-[2.5rem] bg-background border-8 border-background/50 flex items-center justify-center shadow-2xl overflow-hidden transition-transform hover:scale-105 duration-500">
                <div className="absolute inset-0 bg-primary/10 animate-pulse" />
                <span className="relative z-10 text-4xl font-black text-primary uppercase">{nameInitial}</span>
              </div>
              <div className="absolute bottom-2 right-2 h-8 w-8 rounded-xl bg-success border-4 border-background shadow-lg" />
            </div>
            
            <div className="text-center space-y-1 mb-8">
              <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase whitespace-nowrap">
                {profile.vorname} {profile.nachname}
              </h3>
              <p className="text-xs text-primary font-mono bg-primary/10 px-3 py-1 rounded-full">{user.email}</p>
            </div>
            
            <div className="w-full grid grid-cols-1 gap-3">
              <Badge variant="outline" className="flex items-center justify-center gap-2 py-2 border-white/10 bg-white/5">
                <Shield className="h-3 w-3 text-primary" />
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Status: Aktiv</span>
              </Badge>
              
              <Button 
                variant="ghost" 
                className="w-full justify-between hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-all group"
                onClick={onLogout}
              >
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                  <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Abmelden
                </div>
                <ChevronRight className="h-3 w-3 opacity-30" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="glass-card p-6 flex items-center gap-5 border-primary/20 bg-primary/5 relative overflow-hidden group shadow-xl"
        >
          <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-accent opacity-50" />
          <div className="bg-primary/20 p-4 rounded-2xl border border-primary/30 group-hover:bg-primary/30 transition-colors">
            <CreditCard className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Ihr Plan</p>
            <p className="text-lg text-white font-black italic uppercase">
              {profile.plan === 'pro' ? 'Compliance-Flat' : profile.plan === 'starter' ? 'Audit-Pro' : 'Free Starter'}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Main Settings */}
      <div className="lg:col-span-2 space-y-8">
        {/* Account Details */}
        <Card className="glass-card border-white/5 overflow-hidden shadow-2xl">
          <CardHeader className="bg-white/[0.03] border-b border-white/5 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                  <Settings2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-black uppercase tracking-tight italic">Profil Einstellungen</CardTitle>
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Verwalten Sie Ihre persönlichen Daten</p>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleUpdateProfile} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <UserIcon className="h-3 w-3 text-primary" /> Vorname
                  </Label>
                  <Input 
                    placeholder="Eingeben..." 
                    value={profile.vorname}
                    onChange={(e) => setProfile({...profile, vorname: e.target.value})}
                    className="bg-black/40 border-white/10 h-12 focus:border-primary/50 transition-all font-semibold" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <UserIcon className="h-3 w-3 text-primary" /> Nachname
                  </Label>
                  <Input 
                    placeholder="Eingeben..." 
                    value={profile.nachname}
                    onChange={(e) => setProfile({...profile, nachname: e.target.value})}
                    className="bg-black/40 border-white/10 h-12 focus:border-primary/50 transition-all font-semibold" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <Building2 className="h-3 w-3 text-primary" /> Firmenname
                  </Label>
                  <Input 
                    placeholder="Firma GmbH" 
                    value={profile.firmenname}
                    onChange={(e) => setProfile({...profile, firmenname: e.target.value})}
                    className="bg-black/40 border-white/10 h-12 focus:border-primary/50 transition-all font-semibold" 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                    <Briefcase className="h-3 w-3 text-primary" /> Branche
                  </Label>
                  <Input 
                    placeholder="z.B. IT" 
                    value={profile.branche}
                    onChange={(e) => setProfile({...profile, branche: e.target.value})}
                    className="bg-black/40 border-white/10 h-12 focus:border-primary/50 transition-all font-semibold" 
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] uppercase font-black tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                  <Users2 className="h-3 w-3 text-primary" /> Team-Größe
                </Label>
                <Input 
                  placeholder="z.B. 50-250 Mitarbeiter" 
                  value={profile.mitarbeiter}
                  onChange={(e) => setProfile({...profile, mitarbeiter: e.target.value})}
                  className="bg-black/40 border-white/10 h-12 focus:border-primary/50 transition-all font-semibold" 
                />
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  disabled={isSaving}
                  className="neo-btn h-14 px-12 group relative overflow-hidden"
                >
                  <span className="relative z-10 font-black uppercase text-xs tracking-widest flex items-center gap-3">
                    {isSaving ? "Saving..." : "Profil speichern"}
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Button>
              </div>
            </form>

            <Separator className="my-12 bg-white/5" />

            {/* Password Change */}
            <form onSubmit={handleUpdatePassword} className="space-y-6 bg-white/[0.02] p-8 rounded-3xl border border-white/5 shadow-inner">
              <div className="flex items-center gap-4 mb-4">
                <div className="h-8 w-8 rounded-lg bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                  <Lock className="h-4 w-4 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-tight text-white">Sicherheit</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Passwort aktualisieren</p>
                </div>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <Input 
                  type="password"
                  placeholder="Neues Passwort (min. 12 Zeichen)" 
                  value={newPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                  className="bg-black/40 border-white/10 h-12 flex-1 font-mono text-sm tracking-widest"
                />
                <Button 
                  type="submit" 
                  disabled={isUpdating}
                  className="h-12 px-8 bg-zinc-800 hover:bg-zinc-700 text-white border-0 font-black uppercase text-[10px] tracking-[0.2em] shadow-xl"
                >
                  {isUpdating ? "Processing..." : "Aktualisieren"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-500/10 bg-red-500/[0.03] overflow-hidden group hover:bg-red-500/[0.05] transition-all">
          <CardContent className="p-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6">
              <div className="bg-red-500/10 p-5 rounded-[2rem] border border-red-500/20 shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                <Trash2 className="h-8 w-8 text-red-500" />
              </div>
              <div>
                <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Daten-Widerruf</h4>
                <p className="text-sm text-red-400/60 font-medium leading-relaxed max-w-[400px] uppercase text-[10px] tracking-widest mt-1">
                  Hiermit werden alle persönlichen Daten, Leads und Berichte unwiderruflich gelöscht.
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white font-black uppercase text-[11px] tracking-[0.3em] h-14 px-10 transition-all rounded-2xl"
              onClick={handleDeleteAccount}
            >
              Konto Löschen
            </Button>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
