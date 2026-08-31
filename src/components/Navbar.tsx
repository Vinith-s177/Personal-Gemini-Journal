import React from "react";
import {
  ShieldCheck,
  Sparkles,
  Lock,
  Unlock,
  BarChart3,
  BookOpen,
  LogOut,
  User as UserIcon,
  Plus,
  Terminal,
  Cpu,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  currentView: "journal" | "insights";
  setCurrentView: (view: "journal" | "insights") => void;
  onOpenSecurityCenter: () => void;
  onOpenPassphraseModal: () => void;
  onOpenAuthModal: () => void;
  onNewEntry: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  onOpenSecurityCenter,
  onOpenPassphraseModal,
  onOpenAuthModal,
  onNewEntry,
}) => {
  const { user, signOut, isVaultUnlocked } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-[#0A0A0A] border-b border-white/10 text-[#F0F0F0] select-none">
      {/* Top Telemetry Micro-Bar */}
      <div className="border-b border-white/5 bg-[#050505] px-4 sm:px-8 py-1 flex items-center justify-between text-[9px] font-mono tracking-widest text-white/40 uppercase">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-[#00FF9C] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF9C] animate-pulse" />
            NODE_ACTIVE // INSTANCE: 0x4F2A
          </span>
          <span className="hidden md:inline text-white/20">|</span>
          <span className="hidden md:inline">GCP SECRET MANAGER RUNTIME</span>
          <span className="hidden lg:inline text-white/20">|</span>
          <span className="hidden lg:inline">FIRESTORE SUBCOLLECTION ISOLATION</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[#00FF9C]/80">GEMINI-2.5-FLASH</span>
          <span className="text-white/30 hidden sm:inline">IDEATHON_BUILD_V1</span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Brand identity - Bold Typography */}
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.35em] text-[#00FF9C] font-bold mb-0.5 flex items-center gap-2">
              <span>Production Grade Architecture</span>
              <span className="px-1.5 py-0.2 bg-[#00FF9C]/10 border border-[#00FF9C]/30 text-[#00FF9C] text-[9px] font-mono">
                SECURE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tighter uppercase leading-none text-white">
              Personal Gemini Journal
            </h1>
          </div>
        </div>

        {/* Navigation & Action Controls */}
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          
          {/* View switcher */}
          <div className="flex items-center p-0.5 bg-black rounded-sm border border-white/10">
            <button
              id="nav-journal-view"
              onClick={() => setCurrentView("journal")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider transition-all rounded-xs ${
                currentView === "journal"
                  ? "bg-[#00FF9C] text-black shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Entries</span>
            </button>
            <button
              id="nav-insights-view"
              onClick={() => setCurrentView("insights")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider transition-all rounded-xs ${
                currentView === "insights"
                  ? "bg-[#00FF9C] text-black shadow-sm"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Insights</span>
            </button>
          </div>

          {/* Live Security Defense Center button */}
          <button
            id="nav-security-defense-btn"
            onClick={onOpenSecurityCenter}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#00FF9C]/5 border border-[#00FF9C]/40 text-[#00FF9C] hover:bg-[#00FF9C]/15 transition-all text-[11px] font-mono uppercase tracking-wider font-bold"
            title="Inspect Live Threat Defense, Secret Isolation & Security Rules"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#00FF9C] animate-pulse" />
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Security Center</span>
          </button>

          {/* Zero-Knowledge Vault Status */}
          <button
            id="nav-vault-passphrase-btn"
            onClick={onOpenPassphraseModal}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border text-[11px] font-mono uppercase tracking-wider transition-all ${
              isVaultUnlocked
                ? "bg-[#00FF9C]/10 border-[#00FF9C]/60 text-[#00FF9C] hover:bg-[#00FF9C]/20 font-bold"
                : "bg-black border-white/10 text-white/50 hover:text-white"
            }`}
            title={isVaultUnlocked ? "Zero-Knowledge Vault Active" : "Unlock Zero-Knowledge Vault"}
          >
            {isVaultUnlocked ? (
              <>
                <Unlock className="w-3.5 h-3.5 text-[#00FF9C]" />
                <span className="hidden md:inline">Vault: UNLOCKED</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-white/40" />
                <span className="hidden md:inline">Vault: LOCKED</span>
              </>
            )}
          </button>

          {/* User Account / Auth */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="text-right hidden sm:block font-mono">
                <div className="text-[9px] uppercase tracking-widest text-white/40">Auth Identity</div>
                <div className="text-xs font-bold text-white truncate max-w-[130px]">
                  {user.isAnonymous ? "demo_auditor" : user.email?.split("@")[0]}
                </div>
              </div>
              <button
                id="nav-sign-out-btn"
                onClick={signOut}
                className="p-2 rounded-sm bg-white/5 hover:bg-rose-950/40 border border-white/10 hover:border-rose-500/50 text-white/60 hover:text-rose-400 transition-colors"
                title="Sign out of Firebase"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              id="nav-sign-in-btn"
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black text-[11px] font-black uppercase tracking-wider transition-all"
            >
              <UserIcon className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
