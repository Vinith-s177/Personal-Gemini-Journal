import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  MessageSquare,
  HelpCircle,
  Compass,
  ArrowRight,
  Copy,
  Check,
  Terminal,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { chatWithGemini } from "../api";
import { ChatMessage } from "../types";
import { loadChatSession, saveChatSession } from "../firebase";
import { useAuth } from "../context/AuthContext";

interface GeminiChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  entryTitle: string;
  entryContent: string;
  entryId?: string;
  onAppendToEntry: (textToAppend: string) => void;
}

export const GeminiChatDrawer: React.FC<GeminiChatDrawerProps> = ({
  isOpen,
  onClose,
  entryTitle,
  entryContent,
  entryId,
  onAppendToEntry,
}) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-init",
      role: "model",
      content: `Hello! I'm your private Gemini brainstorming & journaling partner. I'm connected securely through your server-side API proxy.\n\nHow can I help you unpack your thoughts today?`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState<"reflective_companion" | "socratic" | "strategic">("reflective_companion");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat session if entryId is set
  useEffect(() => {
    if (isOpen && user && entryId) {
      loadChatSession(user.uid, entryId).then((saved) => {
        if (saved && saved.length > 0) {
          setMessages(saved);
        }
      });
    }
  }, [isOpen, user, entryId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const text = (customPrompt || input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await chatWithGemini({
        messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        entryContext: entryContent ? `Title: ${entryTitle}\n\nContent:\n${entryContent}` : undefined,
        tone,
      });

      const modelMsg: ChatMessage = {
        id: `msg-model-${Date.now()}`,
        role: "model",
        content: response.reply,
        timestamp: new Date().toISOString(),
      };

      const updatedHistory = [...newMessages, modelMsg];
      setMessages(updatedHistory);

      if (user && entryId) {
        saveChatSession(user.uid, entryId, updatedHistory).catch(console.error);
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: "model",
        content: `⚠️ Error communicating with Gemini API proxy: ${err.message || "Unknown error"}`,
        timestamp: new Date().toISOString(),
      };
      setMessages([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const quickPrompts = [
    "What are the underlying assumptions in this reflection?",
    "Help me break this thought into 3 actionable milestones.",
    "Offer a constructive psychological reframe on this challenge.",
    "Synthesize the key strategic trade-offs discussed.",
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/80 backdrop-blur-sm animate-fade-in flex justify-end">
      <div className="w-full max-w-xl bg-[#080808] border-l border-white/10 text-white flex flex-col h-full shadow-2xl animate-slide-left relative font-sans">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-white/10 bg-[#0A0A0A] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#00FF9C] animate-pulse"></div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] font-mono font-bold text-[#00FF9C]">
                LIVE AI SESSION // BRAINSTORMING_V12
              </div>
              <h2 className="font-black text-lg uppercase tracking-tight text-white leading-none mt-0.5">
                Gemini Thought Companion
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-sm bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tone Selector & Active Context Badge */}
        <div className="px-5 py-3 bg-[#050505] border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          
          {/* Tone Selector */}
          <div className="flex items-center gap-1 overflow-x-auto font-mono">
            <span className="text-[10px] text-white/40 uppercase tracking-wider mr-1">TONE:</span>
            <button
              onClick={() => setTone("reflective_companion")}
              className={`px-2 py-0.5 rounded-xs text-[10px] uppercase tracking-wider transition-all ${
                tone === "reflective_companion"
                  ? "bg-[#00FF9C] text-black font-black"
                  : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              Companion
            </button>
            <button
              onClick={() => setTone("socratic")}
              className={`px-2 py-0.5 rounded-xs text-[10px] uppercase tracking-wider transition-all ${
                tone === "socratic"
                  ? "bg-[#00FF9C] text-black font-black"
                  : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              Socratic
            </button>
            <button
              onClick={() => setTone("strategic")}
              className={`px-2 py-0.5 rounded-xs text-[10px] uppercase tracking-wider transition-all ${
                tone === "strategic"
                  ? "bg-[#00FF9C] text-black font-black"
                  : "bg-white/5 border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              Strategic
            </button>
          </div>

          {/* Context Attached */}
          {entryTitle && (
            <span className="text-[10px] font-mono text-white/50 truncate max-w-[200px]">
              CTX: {entryTitle}
            </span>
          )}
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-sm transition-all ${
                msg.role === "user"
                  ? "bg-white/5 border-l-4 border-white/20 ml-6"
                  : "bg-[#00FF9C]/5 border-l-4 border-[#00FF9C] mr-6"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                <span className={msg.role === "user" ? "text-white/60 font-bold uppercase" : "text-[#00FF9C] font-bold uppercase tracking-wider flex items-center gap-1.5"}>
                  {msg.role === "user" ? (
                    "❯ AUTHOR DIRECTIVE"
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      GEMINI-2.5 // SYNTHESIS
                    </>
                  )}
                </span>
                <span className="text-white/30 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

              <div className={`text-sm leading-relaxed prose prose-invert max-w-none ${
                msg.role === "user" ? "text-white/90 font-sans" : "text-[#00FF9C]/90 font-sans font-medium"
              }`}>
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>

              {/* Action buttons inside model response */}
              {msg.role === "model" && msg.id !== "msg-init" && (
                <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-end gap-2 font-mono">
                  <button
                    onClick={() => copyMessage(msg.content, msg.id)}
                    className="p-1 rounded-xs hover:bg-white/10 text-white/40 hover:text-white text-[10px] flex items-center gap-1"
                    title="Copy to clipboard"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-[#00FF9C]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === msg.id ? "COPIED" : "COPY"}</span>
                  </button>
                  <button
                    onClick={() => onAppendToEntry(`\n\n### Gemini Insight (${new Date().toLocaleDateString()})\n${msg.content}`)}
                    className="p-1 rounded-xs bg-[#00FF9C]/10 border border-[#00FF9C]/30 text-[#00FF9C] hover:bg-[#00FF9C]/20 text-[10px] flex items-center gap-1 font-bold uppercase"
                    title="Append insight to journal content"
                  >
                    <PlusCircle className="w-3 h-3" />
                    <span>INSERT INTO NOTE</span>
                  </button>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="p-4 bg-[#00FF9C]/5 border-l-4 border-[#00FF9C] rounded-sm mr-6 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#00FF9C] animate-pulse"></div>
              <span className="text-xs font-mono text-[#00FF9C] tracking-wider uppercase font-bold">
                STREAMING REASONING FROM GEMINI API PROXY...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-2 bg-[#050505] border-t border-white/10 overflow-x-auto no-scrollbar flex items-center gap-2">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qp)}
              disabled={loading}
              className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 bg-white/5 border border-white/10 text-white/60 hover:text-[#00FF9C] hover:border-[#00FF9C]/40 rounded-xs whitespace-nowrap transition-colors"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Input Box matching Design HTML */}
        <div className="p-4 bg-black border-t border-white/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3 bg-[#080808] border border-white/10 focus-within:border-[#00FF9C] p-2 rounded-sm"
          >
            <span className="text-white/30 font-mono text-sm pl-2">❯</span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type secure directive for Gemini..."
              disabled={loading}
              className="flex-1 bg-transparent text-xs text-white placeholder:text-white/30 outline-none font-mono"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-3 py-1.5 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black text-[10px] font-black uppercase tracking-wider rounded-xs transition-all disabled:opacity-30 active:scale-95 shrink-0"
            >
              ENTER
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
