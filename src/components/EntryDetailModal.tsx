import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  Unlock,
  Sparkles,
  Calendar,
  Tag,
  Edit3,
  Download,
  Share2,
  CheckSquare,
  Compass,
  HeartPulse,
  Bot,
  Layers,
  Copy,
  Check,
  Terminal,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { JournalEntry } from "../types";
import { useAuth } from "../context/AuthContext";
import { decryptZeroKnowledge } from "../crypto";

interface EntryDetailModalProps {
  entry: JournalEntry | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (entry: JournalEntry) => void;
  onOpenChat: (title: string, content: string, entryId?: string) => void;
  onOpenPassphraseModal: () => void;
}

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({
  entry,
  isOpen,
  onClose,
  onEdit,
  onOpenChat,
  onOpenPassphraseModal,
}) => {
  const { vaultPassphrase, isVaultUnlocked } = useAuth();
  const [decryptedContent, setDecryptedContent] = useState<string | null>(null);
  const [decryptionError, setDecryptionError] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (entry && entry.isEncrypted && entry.encryptedData && entry.iv && entry.salt) {
      if (vaultPassphrase) {
        decryptZeroKnowledge(entry.encryptedData, entry.iv, entry.salt, vaultPassphrase)
          .then((text) => {
            setDecryptedContent(text);
            setDecryptionError(false);
          })
          .catch((err) => {
            console.error("Decryption failed", err);
            setDecryptedContent(null);
            setDecryptionError(true);
          });
      } else {
        setDecryptedContent(null);
        setDecryptionError(false);
      }
    } else {
      setDecryptedContent(entry?.content || null);
      setDecryptionError(false);
    }
  }, [entry, vaultPassphrase]);

  if (!isOpen || !entry) return null;

  const displayContent = entry.isEncrypted ? decryptedContent : entry.content;

  const handleCopy = () => {
    navigator.clipboard.writeText(displayContent || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in font-sans">
      <div className="bg-[#0A0A0A] border border-white/10 rounded-sm w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl text-white relative">
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#050505] flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-xs bg-[#0A0A0A] border border-white/10 text-[#00FF9C] font-mono font-bold text-[10px] uppercase tracking-wider">
                {entry.category || "General"}
              </span>
              {entry.isEncrypted && (
                <span className="px-2 py-0.5 rounded-xs bg-[#00FF9C]/10 text-[#00FF9C] border border-[#00FF9C]/30 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#00FF9C]" />
                  AES-256 SEALED
                </span>
              )}
              {entry.sentiment && (
                <span className="px-2 py-0.5 rounded-xs bg-white/5 border border-white/10 text-white/80 text-[10px] font-mono uppercase tracking-wider font-bold">
                  {entry.sentiment}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-white mt-1">
              {entry.title}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[#0A0A0A]">
          
          {/* Decryption status for encrypted entries */}
          {entry.isEncrypted && (
            <div className="p-4 bg-[#050505] border border-white/10 rounded-sm">
              {isVaultUnlocked && decryptedContent ? (
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-[#00FF9C] font-bold">
                    <Unlock className="w-4 h-4" />
                    <span>Decrypted in browser memory via local AES-GCM-256 key</span>
                  </div>
                  <span className="text-white/40 text-[10px]">CIPHERTEXT_UNSEALED</span>
                </div>
              ) : decryptionError ? (
                <div className="flex items-center justify-between text-xs font-mono text-rose-300">
                  <span>⚠️ Active vault passphrase failed to decrypt this entry.</span>
                  <button
                    onClick={onOpenPassphraseModal}
                    className="px-2.5 py-1 bg-[#00FF9C] text-black font-black uppercase text-[10px] rounded-xs"
                  >
                    Change Key
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-white/70">
                    <Lock className="w-4 h-4 text-[#00FF9C]" />
                    <span>Sealed with Zero-Knowledge Encryption. Passphrase required to read.</span>
                  </div>
                  <button
                    onClick={onOpenPassphraseModal}
                    className="px-3 py-1 bg-[#00FF9C] text-black font-black uppercase text-[10px] tracking-wider rounded-xs"
                  >
                    Unlock Vault
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AI Executive Summary Banner */}
          {entry.summary && (
            <div className="p-5 bg-[#050505] border-l-4 border-[#00FF9C] border-y border-r border-white/10 rounded-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[#00FF9C]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Gemini Executive Synthesis</span>
                </div>
                {entry.moodScore && (
                  <span className="text-[10px] font-mono text-white/60">
                    MOOD RATING: {entry.moodScore}/10
                  </span>
                )}
              </div>
              <p className="text-xs text-white/90 leading-relaxed italic font-sans">
                "{entry.summary}"
              </p>
            </div>
          )}

          {/* Main Content */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">
                REFLECTIVE CONTENT
              </span>
              <button
                onClick={handleCopy}
                className="text-[10px] font-mono uppercase text-white/60 hover:text-white flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3 text-[#00FF9C]" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "COPIED" : "COPY TEXT"}</span>
              </button>
            </div>

            <div className="p-4 bg-[#050505] border border-white/10 rounded-sm min-h-[160px] prose prose-invert max-w-none text-sm text-white/90 font-mono leading-relaxed">
              {entry.isEncrypted && !decryptedContent ? (
                <div className="py-8 text-center space-y-2 font-mono text-xs text-white/40">
                  <div>🔒 [SEALED CIPHERTEXT PAYLOAD]</div>
                  <div>Unlock your Zero-Knowledge Vault with your passphrase to view plaintext.</div>
                </div>
              ) : (
                <ReactMarkdown>{displayContent || ""}</ReactMarkdown>
              )}
            </div>
          </div>

          {/* Action Items & Cognitive Reframes */}
          {( (entry.actionItems && entry.actionItems.length > 0) || (entry.cognitiveReframes && entry.cognitiveReframes.length > 0) ) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono">
              {entry.actionItems && entry.actionItems.length > 0 && (
                <div className="p-4 bg-[#050505] border border-white/10 rounded-sm space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#00FF9C] flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Action Items Extracted</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-white/80">
                    {entry.actionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#00FF9C]">❯</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {entry.cognitiveReframes && entry.cognitiveReframes.length > 0 && (
                <div className="p-4 bg-[#050505] border border-white/10 rounded-sm space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#00FF9C] flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Cognitive Reframes</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-white/80">
                    {entry.cognitiveReframes.map((rf, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#00FF9C]">❯</span>
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Meta Tags */}
          {entry.tags && entry.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 font-mono pt-2 border-t border-white/10">
              {entry.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 text-[10px] uppercase rounded-xs bg-[#050505] border border-white/10 text-white/70"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-[#050505] flex items-center justify-between text-xs font-mono">
          <div className="text-[10px] text-white/40 uppercase">
            LOGGED: {new Date(entry.createdAt).toLocaleString()}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenChat(entry.title, displayContent || "", entry.id)}
              className="px-3 py-1.5 bg-[#00FF9C]/10 border border-[#00FF9C]/30 text-[#00FF9C] hover:bg-[#00FF9C]/20 font-bold uppercase text-[10px] tracking-wider rounded-xs transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Brainstorm with Gemini</span>
            </button>
            <button
              onClick={() => onEdit(entry)}
              className="px-4 py-1.5 bg-[#00FF9C] text-black font-black uppercase text-[10px] tracking-wider rounded-xs hover:bg-[#00FF9C]/90 transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Entry</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
