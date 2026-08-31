import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Save,
  Lock,
  Unlock,
  Mic,
  MicOff,
  Eye,
  Edit3,
  Bot,
  Tag,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Compass,
  ArrowLeft,
  Shield,
  Layers,
  Terminal,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { JournalCategory, JournalEntry, SentimentType, AISynthesis } from "../types";
import { summarizeEntryWithGemini } from "../api";
import { encryptZeroKnowledge, decryptZeroKnowledge } from "../crypto";
import { useAuth } from "../context/AuthContext";
import confetti from "canvas-confetti";

interface JournalEditorProps {
  initialEntry?: JournalEntry | null;
  onSave: (entry: JournalEntry) => Promise<void>;
  onCancel: () => void;
  onOpenChatDrawer: (title: string, content: string, entryId?: string) => void;
  onOpenPassphraseModal: () => void;
}

const CATEGORIES: JournalCategory[] = [
  "Brainstorming",
  "Personal Reflection",
  "Strategic Planning",
  "Gratitude & Wins",
  "Problem Solving",
  "Daily Log",
];

export const JournalEditor: React.FC<JournalEditorProps> = ({
  initialEntry,
  onSave,
  onCancel,
  onOpenChatDrawer,
  onOpenPassphraseModal,
}) => {
  const { user, vaultPassphrase, isVaultUnlocked } = useAuth();
  
  const [title, setTitle] = useState(initialEntry?.title || "");
  const [content, setContent] = useState(initialEntry?.content || "");
  const [category, setCategory] = useState<JournalCategory>(initialEntry?.category || "Personal Reflection");
  const [isEncrypted, setIsEncrypted] = useState<boolean>(initialEntry?.isEncrypted || false);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  
  // AI summary state
  const [summary, setSummary] = useState<string | undefined>(initialEntry?.summary);
  const [sentiment, setSentiment] = useState<SentimentType | undefined>(initialEntry?.sentiment);
  const [moodScore, setMoodScore] = useState<number | undefined>(initialEntry?.moodScore);
  const [tags, setTags] = useState<string[]>(initialEntry?.tags || []);
  const [actionItems, setActionItems] = useState<string[]>(initialEntry?.actionItems || []);
  const [cognitiveReframes, setCognitiveReframes] = useState<string[]>(initialEntry?.cognitiveReframes || []);
  const [keyDecisions, setKeyDecisions] = useState<string[]>(initialEntry?.keyDecisions || []);
  const [tagInput, setTagInput] = useState("");

  // Status & loading states
  const [saving, setSaving] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // If initial entry was encrypted and vault is unlocked, decrypt content if needed
  useEffect(() => {
    if (initialEntry && initialEntry.isEncrypted && initialEntry.encryptedData && initialEntry.iv && initialEntry.salt) {
      if (vaultPassphrase) {
        decryptZeroKnowledge(
          initialEntry.encryptedData,
          initialEntry.iv,
          initialEntry.salt,
          vaultPassphrase
        )
          .then((decrypted) => {
            setContent(decrypted);
          })
          .catch((err) => {
            console.error("Failed to decrypt initial entry with current passphrase", err);
            setFeedback({
              type: "error",
              message: "Could not decrypt entry with active passphrase. Please check your vault key.",
            });
          });
      }
    }
  }, [initialEntry, vaultPassphrase]);

  // Voice dictation using Web Speech API
  const toggleListening = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      setFeedback({
        type: "error",
        message: "Voice dictation is not supported by your current browser.",
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let current = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          setContent((prev) => prev + " " + event.results[i][0].transcript);
        }
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // AI Summarization & Cognitive extraction
  const handleGenerateSummary = async () => {
    if (!content.trim()) {
      setFeedback({
        type: "error",
        message: "Please write some reflection content before requesting Gemini AI analysis.",
      });
      return;
    }

    setSummarizing(true);
    setFeedback(null);

    try {
      const response = await summarizeEntryWithGemini({
        title: title || "Untitled Reflection",
        content,
      });

      const synthesis = response.summary;

      setSummary(synthesis.summaryText);
      setSentiment(synthesis.sentiment);
      setMoodScore(synthesis.moodScore);
      if (synthesis.category) {
        setCategory(synthesis.category);
      }
      setTags((prev) => Array.from(new Set([...prev, ...(synthesis.tags || [])])));
      setActionItems(synthesis.actionItems || []);
      setCognitiveReframes(synthesis.cognitiveReframes || []);
      setKeyDecisions(synthesis.keyDecisions || []);

      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.8 },
      });

      setFeedback({
        type: "success",
        message: "Gemini analysis generated successfully! Emotional arc and action items extracted.",
      });
    } catch (err: any) {
      console.error(err);
      setFeedback({
        type: "error",
        message: err.message || "Failed to analyze reflection with Gemini API proxy.",
      });
    } finally {
      setSummarizing(false);
    }
  };

  // Tag management
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      const cleanTag = tagInput.trim().toLowerCase().replace(/^#/, "");
      if (!tags.includes(cleanTag)) {
        setTags([...tags, cleanTag]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Save entry handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      setFeedback({ type: "error", message: "Please provide a title for your reflection." });
      return;
    }

    if (!content.trim()) {
      setFeedback({ type: "error", message: "Journal content cannot be empty." });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
      let encryptedPayload: { encryptedData?: string; iv?: string; salt?: string } = {};

      if (isEncrypted) {
        if (!vaultPassphrase) {
          onOpenPassphraseModal();
          setFeedback({
            type: "error",
            message: "Vault passphrase required for Zero-Knowledge encryption. Please set your vault key.",
          });
          setSaving(false);
          return;
        }

        const cipher = await encryptZeroKnowledge(content, vaultPassphrase);
        encryptedPayload = {
          encryptedData: cipher.encryptedData,
          iv: cipher.iv,
          salt: cipher.salt,
        };
      }

      const entryToSave: JournalEntry = {
        id: initialEntry?.id || `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        userId: user?.uid || "demo-user",
        title: title.trim(),
        content: isEncrypted ? "" : content, // Clear plaintext if zero-knowledge encrypted
        category,
        isEncrypted,
        ...encryptedPayload,
        summary,
        sentiment,
        moodScore,
        tags,
        actionItems,
        cognitiveReframes,
        keyDecisions,
        wordCount,
        createdAt: initialEntry?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await onSave(entryToSave);
    } catch (err: any) {
      console.error(err);
      setFeedback({
        type: "error",
        message: err.message || "Failed to persist journal entry. Check connection.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-sm shadow-xl p-5 sm:p-8 animate-fade-in space-y-6">
      
      {/* Top action navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="p-2 bg-[#050505] hover:bg-white/10 rounded-sm border border-white/10 text-white/70 hover:text-white transition-colors"
            title="Return to list"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#00FF9C] font-bold">
              {initialEntry ? "ENTRY_MUTATION // EDIT" : "ENTRY_INITIALIZE // NEW"}
            </div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              {initialEntry ? "Edit Reflection" : "New Reflection Studio"}
            </h2>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Brainstorm Companion button */}
          <button
            type="button"
            onClick={() => onOpenChatDrawer(title, content, initialEntry?.id)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#050505] hover:bg-[#00FF9C]/10 border border-white/10 hover:border-[#00FF9C]/40 text-[#00FF9C] text-xs font-mono uppercase tracking-wider rounded-sm transition-all font-bold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Brainstorm with Gemini</span>
          </button>

          {/* AI Executive Summarize button */}
          <button
            type="button"
            onClick={handleGenerateSummary}
            disabled={summarizing || !content.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-mono uppercase tracking-wider rounded-sm transition-all disabled:opacity-40"
          >
            <Bot className={`w-3.5 h-3.5 ${summarizing ? "animate-spin text-[#00FF9C]" : "text-[#00FF9C]"}`} />
            <span>{summarizing ? "Analyzing..." : "Gemini Analyze"}</span>
          </button>

          {/* Save Button */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-xs tracking-wider rounded-sm transition-all shadow-md disabled:opacity-50 active:scale-[0.98]"
          >
            <Save className="w-4 h-4 stroke-[3]" />
            <span>{saving ? "SAVING..." : "COMMIT ENTRY"}</span>
          </button>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-4 rounded-sm border text-xs font-mono flex items-center justify-between gap-3 ${
            feedback.type === "success"
              ? "bg-[#00FF9C]/10 border-[#00FF9C]/50 text-[#00FF9C]"
              : "bg-rose-950/40 border-rose-500/50 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-white/60 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Form Controls */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Title Input */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
            Entry Title // Directive
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Zero-Trust Architecture Blueprint & Threat Model"
            className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] focus:ring-1 focus:ring-[#00FF9C] rounded-sm px-4 py-3 text-lg font-black uppercase tracking-tight text-white placeholder:text-white/20 outline-none transition-all"
          />
        </div>

        {/* Metadata Controls: Category & Encryption & Dictation */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          
          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
              Taxonomy Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as JournalCategory)}
              className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] rounded-sm px-3 py-2 text-xs font-mono text-white outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Zero-Knowledge Vault Encryption Toggle */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
              Data Privacy Vault
            </label>
            <button
              type="button"
              onClick={() => {
                if (!isEncrypted && !vaultPassphrase) {
                  onOpenPassphraseModal();
                }
                setIsEncrypted(!isEncrypted);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-sm border text-xs font-mono uppercase tracking-wider transition-all ${
                isEncrypted
                  ? "bg-[#00FF9C]/10 border-[#00FF9C] text-[#00FF9C] font-bold"
                  : "bg-[#050505] border-white/10 text-white/50 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-1.5">
                {isEncrypted ? <Lock className="w-3.5 h-3.5 text-[#00FF9C]" /> : <Unlock className="w-3.5 h-3.5 text-white/40" />}
                <span>{isEncrypted ? "AES-256 SEALED" : "STANDARD STORAGE"}</span>
              </div>
              <span className="text-[9px] font-mono opacity-80">{isEncrypted ? "ZK-ON" : "OFF"}</span>
            </button>
          </div>

          {/* Voice Dictation */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
              Speech-to-Text Dictation
            </label>
            <button
              type="button"
              onClick={toggleListening}
              className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm border text-xs font-mono uppercase tracking-wider transition-all ${
                isListening
                  ? "bg-rose-950/60 border-rose-500 text-rose-300 animate-pulse font-bold"
                  : "bg-[#050505] border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {isListening ? <MicOff className="w-3.5 h-3.5 text-rose-400" /> : <Mic className="w-3.5 h-3.5 text-[#00FF9C]" />}
              <span>{isListening ? "RECORDING SPEECH..." : "START DICTATION"}</span>
            </button>
          </div>
        </div>

        {/* Content Tabs & Textarea */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className={`flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-all rounded-xs ${
                  activeTab === "write"
                    ? "bg-[#00FF9C] text-black font-black"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <Edit3 className="w-3 h-3" />
                <span>WRITE // DIRECTIVE</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1.5 px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-all rounded-xs ${
                  activeTab === "preview"
                    ? "bg-[#00FF9C] text-black font-black"
                    : "text-white/50 hover:text-white"
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>PREVIEW // RENDER</span>
              </button>
            </div>

            <div className="text-[10px] text-white/40 font-mono flex items-center gap-3">
              <span>{content.trim().split(/\s+/).filter(Boolean).length} WORDS</span>
              <span>•</span>
              <span>{content.length} CHARS</span>
            </div>
          </div>

          {activeTab === "write" ? (
            <textarea
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Express your raw reflections, architectural decisions, emotional states, or tactical plans. Format with Markdown (#, **, -)..."
              className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] focus:ring-1 focus:ring-[#00FF9C] rounded-sm p-4 text-sm text-white placeholder:text-white/20 outline-none font-mono leading-relaxed resize-y"
            />
          ) : (
            <div className="bg-[#050505] border border-white/10 rounded-sm p-5 min-h-[300px] prose prose-invert max-w-none text-sm text-white/90 leading-relaxed font-sans">
              {content.trim() ? (
                <ReactMarkdown>{content}</ReactMarkdown>
              ) : (
                <span className="text-white/30 italic font-mono text-xs">Nothing to preview yet.</span>
              )}
            </div>
          )}
        </div>

        {/* AI Synthesis Details Section if available */}
        {(summary || sentiment || actionItems.length > 0 || cognitiveReframes.length > 0) && (
          <div className="bg-[#050505] border-l-4 border-[#00FF9C] border-y border-r border-white/10 p-5 rounded-xs space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#00FF9C] font-mono">
                <Sparkles className="w-4 h-4" />
                <span>Gemini Cognitive Synthesis & Emotion Metrics</span>
              </div>
              <div className="flex items-center gap-2">
                {sentiment && (
                  <span className="px-2 py-0.5 rounded-xs bg-[#00FF9C]/10 border border-[#00FF9C]/30 text-[#00FF9C] text-[10px] font-mono font-bold uppercase">
                    {sentiment}
                  </span>
                )}
                {moodScore && (
                  <span className="text-[10px] font-mono text-white/80 font-bold bg-white/5 px-2 py-0.5 border border-white/10 rounded-xs">
                    MOOD INDEX: {moodScore}/10
                  </span>
                )}
              </div>
            </div>

            {summary && (
              <div className="space-y-1">
                <div className="text-[9px] font-mono uppercase tracking-widest text-white/40 font-bold">
                  Executive Summary
                </div>
                <p className="text-xs text-white/90 leading-relaxed italic bg-black/50 p-3 rounded-xs border border-white/5 font-sans">
                  "{summary}"
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {actionItems.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Action Items Extracted</span>
                  </div>
                  <ul className="space-y-1 text-xs text-white/80 font-mono">
                    {actionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#00FF9C]">❯</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {cognitiveReframes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[9px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Cognitive Reframes</span>
                  </div>
                  <ul className="space-y-1 text-xs text-white/80 font-mono">
                    {cognitiveReframes.map((rf, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[#00FF9C]">❯</span>
                        <span>{rf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tags input */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <label className="text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">
            Meta Tags (Press Enter to Add)
          </label>
          <div className="flex flex-wrap items-center gap-2 bg-[#050505] p-2.5 rounded-sm border border-white/10">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xs bg-white/5 border border-white/10 text-white text-[10px] font-mono uppercase"
              >
                <span>#{tag}</span>
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-rose-400 text-white/40 ml-1 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="+ add tag..."
              className="bg-transparent text-xs text-white placeholder:text-white/30 outline-none font-mono uppercase flex-1 min-w-[100px]"
            />
          </div>
        </div>

        {/* Bottom Save bar */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-mono uppercase tracking-wider text-white/60 hover:text-white transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-xs tracking-wider rounded-sm transition-all shadow-md active:scale-[0.98]"
          >
            <Save className="w-4 h-4 stroke-[3]" />
            <span>{saving ? "SAVING RECORD..." : "COMMIT ENTRY"}</span>
          </button>
        </div>

      </form>
    </div>
  );
};
