import React, { useState } from "react";
import {
  Shield,
  Lock,
  Mail,
  KeyRound,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Terminal,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInAsDemoUser } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "signin") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInAsDemoUser();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Demo sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-sm w-full max-w-md overflow-hidden shadow-2xl text-white relative">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-[#050505] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/50 hover:text-white p-1 rounded-sm hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#00FF9C] font-bold mb-1">
            FIREBASE IDENTITY // CRYPTOGRAPHIC AUTH
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-white leading-none">
            {mode === "signin" ? "Account Authentication" : "Register Protected Vault"}
          </h2>
          <p className="text-xs font-mono text-white/50 mt-2">
            Per-user subcollections isolated to <code className="text-[#00FF9C]">/users/{'{uid}'}/*</code> with zero cross-tenant visibility.
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-5 bg-[#0A0A0A]">
          {error && (
            <div className="p-3 bg-rose-950/40 border border-rose-500/50 rounded-xs text-rose-300 text-xs font-mono flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] rounded-xs pl-9 pr-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] rounded-xs pl-9 pr-3 py-2 text-xs font-mono text-white outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-xs tracking-wider rounded-xs transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : mode === "signin" ? "SIGN IN SECURELY" : "CREATE ACCOUNT"}
            </button>
          </form>

          {/* Social / Demo alternatives */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 text-center">
              OR CHOOSE IDENTITY PROVIDER
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="w-full py-2 bg-[#050505] hover:bg-white/5 border border-white/10 text-white font-mono text-xs uppercase tracking-wider rounded-xs transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 1.8 14.7 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.5 2.7C6.3 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.4 14.7c-.2-.7-.4-1.5-.4-2.7s.2-2 .4-2.7L1.9 6.6C.7 9 0 10.4 0 12s.7 3 1.9 5.4l3.5-2.7z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.7-2.2-6.6-5l-3.5 2.7C3.7 20.4 7.5 23 12 23z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="w-full py-2 bg-[#00FF9C]/10 hover:bg-[#00FF9C]/20 border border-[#00FF9C]/30 text-[#00FF9C] font-mono text-xs uppercase tracking-wider font-bold rounded-xs transition-all flex items-center justify-center gap-2"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Instant Sandbox Demo Access</span>
            </button>
          </div>

          {/* Toggle Mode */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="text-xs font-mono text-white/50 hover:text-[#00FF9C] uppercase tracking-wider transition-colors"
            >
              {mode === "signin"
                ? "NEED AN ACCOUNT? REGISTER PARTITION ❯"
                : "ALREADY REGISTERED? SIGN IN ❯"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
