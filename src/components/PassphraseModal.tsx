import React, { useState } from "react";
import { Lock, Unlock, Key, ShieldCheck, X, Eye, EyeOff, AlertTriangle, Terminal } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface PassphraseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlocked?: () => void;
}

export const PassphraseModal: React.FC<PassphraseModalProps> = ({
  isOpen,
  onClose,
  onUnlocked,
}) => {
  const { vaultPassphrase, setVaultPassphrase, isVaultUnlocked } = useAuth();
  const [passphrase, setPassphrase] = useState("");
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim() || passphrase.length < 6) {
      setMessage("Passphrase must be at least 6 characters long.");
      return;
    }

    setVaultPassphrase(passphrase.trim());
    setMessage("Vault unlocked! Encrypted notes are now decrypted in local browser memory.");
    if (onUnlocked) onUnlocked();
    setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleLock = () => {
    setVaultPassphrase(null);
    setPassphrase("");
    setMessage("Vault locked. Encrypted notes are now sealed.");
    setTimeout(() => {
      onClose();
    }, 900);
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
            CLIENT-SIDE CIPHER // ZERO-KNOWLEDGE
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-white leading-none">
            Zero-Knowledge Vault
          </h2>
          <p className="text-xs font-mono text-white/50 mt-2">
            AES-GCM-256 derived via PBKDF2 (100,000 iterations). Your passphrase never leaves the browser.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 bg-[#0A0A0A]">
          {message && (
            <div className="p-3 bg-[#00FF9C]/10 border border-[#00FF9C]/40 rounded-xs text-[#00FF9C] text-xs font-mono flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {isVaultUnlocked ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#050505] border border-[#00FF9C]/40 rounded-xs">
                <div className="flex items-center gap-2 text-[#00FF9C] font-mono font-bold text-xs uppercase tracking-wider">
                  <Unlock className="w-4 h-4" />
                  <span>Vault Status: UNSEALED</span>
                </div>
                <p className="text-xs font-mono text-white/60 mt-1">
                  Active key is derived in ephemeral browser memory. Encrypted entries can be read and edited securely.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLock}
                className="w-full py-2.5 px-4 bg-black hover:bg-rose-950/60 hover:border-rose-500/50 border border-white/10 text-white font-mono uppercase text-xs tracking-wider rounded-xs transition-all font-bold"
              >
                Seal Vault & Clear Key Memory
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
                  Enter Vault Passphrase
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-white/30 absolute left-3 top-3" />
                  <input
                    type={showPassphrase ? "text" : "password"}
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Min 6 characters..."
                    className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] rounded-xs pl-9 pr-10 py-2.5 text-xs font-mono text-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassphrase(!showPassphrase)}
                    className="absolute right-3 top-3 text-white/40 hover:text-white"
                  >
                    {showPassphrase ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-xs tracking-wider rounded-xs transition-all shadow-md active:scale-[0.98]"
              >
                UNLOCK VAULT
              </button>
            </form>
          )}

          <div className="p-3 bg-black rounded-xs border border-white/5 text-[10px] font-mono text-white/40 space-y-1">
            <div className="text-white/60 font-bold uppercase">CRYPTOGRAPHIC GUARANTEE</div>
            <div>Even Firebase database administrators or cloud backend providers cannot read plaintext entries stored in this mode without this passphrase.</div>
          </div>
        </div>

      </div>
    </div>
  );
};
