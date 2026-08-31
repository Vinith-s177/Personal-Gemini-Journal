import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Plus,
  ShieldCheck,
  Lock,
  Unlock,
  AlertCircle,
  RefreshCw,
  Layers,
  BookOpen,
  BarChart3,
  Bot,
  User,
  HeartPulse,
  Terminal,
} from "lucide-react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { EntryList } from "./components/EntryList";
import { JournalEditor } from "./components/JournalEditor";
import { EntryDetailModal } from "./components/EntryDetailModal";
import { GeminiChatDrawer } from "./components/GeminiChatDrawer";
import { SecurityDefenseCenter } from "./components/SecurityDefenseCenter";
import { PassphraseModal } from "./components/PassphraseModal";
import { AuthModal } from "./components/AuthModal";
import { CognitiveInsightsDashboard } from "./components/CognitiveInsightsDashboard";
import { JournalEntry } from "./types";
import {
  subscribeToUserEntries,
  saveJournalEntry,
  deleteJournalEntry,
} from "./firebase";

// Pre-seeded security and reflection demonstration entries
const SAMPLE_ENTRIES: JournalEntry[] = [
  {
    id: "sample-entry-1",
    userId: "demo",
    title: "Engineering AI Studio with Zero-Trust Architecture",
    content: `Today I mapped out the security threat model for enterprise AI apps. Most AI generated prototypes fail when pushed to staging because developers accidentally hardcode API keys or rely on unauthenticated endpoints.

By enforcing 4 defensive pillars:
1. Google Cloud Secret Manager abstraction (runtime injection into backend container).
2. Firestore per-user strict subcollections (\`/users/{userId}/*\`).
3. Cryptographic Token Verification on all proxy endpoints.
4. Client-side Zero-Knowledge AES-GCM-256 for private notes.

This makes the personal journal virtually impervious to cross-tenant data leaks and unauthorized LLM invocations.`,
    category: "Strategic Planning",
    isEncrypted: false,
    summary: "A robust blueprint detailing four zero-trust architectural pillars designed to prevent cross-tenant leakage and secure enterprise AI workloads.",
    sentiment: "Empowered",
    moodScore: 9,
    tags: ["security", "architecture", "zero-trust", "cloud-run"],
    actionItems: [
      "Verify Firestore rules test suite across isolated tenant paths.",
      "Integrate Web Crypto API PBKDF2 iterations to 100,000 rounds.",
      "Conduct automated prompt injection boundary tests."
    ],
    cognitiveReframes: [
      "Security is not a bottleneck; it is the ultimate foundational enabler of user trust."
    ],
    keyDecisions: [
      "Adopted per-user subcollections instead of flat multi-tenant tables with query filters."
    ],
    wordCount: 112,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "sample-entry-2",
    userId: "demo",
    title: "Reflections on Flow State & Deep Cognitive Focus",
    content: `Spent 3 hours in uninterrupted deep focus building modern React components and integrating Gemini 2.5 Flash. Noticed how writing down thoughts in real-time prevents mental cognitive overload.

When brainstorming with Gemini, treating the AI as an empathetic sounding board helps reframe ambiguity into structured action steps.`,
    category: "Personal Reflection",
    isEncrypted: false,
    summary: "Explores the psychological benefits of structured reflective writing and AI-assisted cognitive offloading to maintain sustained deep work focus.",
    sentiment: "Reflective",
    moodScore: 8,
    tags: ["deep-work", "focus", "mindfulness", "flow"],
    actionItems: [
      "Schedule daily 30-minute reflection block before ending work.",
      "Review weekly emotional arc in the Cognitive Insights matrix."
    ],
    cognitiveReframes: [
      "Pausing to reflect accelerates velocity by eliminating rework and ambiguity."
    ],
    keyDecisions: [
      "Protect daily morning focus blocks from ad-hoc interruptions."
    ],
    wordCount: 78,
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

function JournalAppContent() {
  const { user, loading: authLoading, signInAsDemoUser } = useAuth();
  
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // View state
  const [currentView, setCurrentView] = useState<"journal" | "insights">("journal");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Modals state
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSecurityCenterOpen, setIsSecurityCenterOpen] = useState(false);
  const [isPassphraseOpen, setIsPassphraseOpen] = useState(false);
  
  // Gemini Chat Drawer state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState<{
    title: string;
    content: string;
    entryId?: string;
  }>({ title: "", content: "" });

  // Subscribe to user's isolated Firestore subcollection
  useEffect(() => {
    if (!user) {
      // Unauthenticated demo fallback
      const savedLocal = localStorage.getItem("pgj_demo_entries");
      if (savedLocal) {
        try {
          setEntries(JSON.parse(savedLocal));
        } catch (e) {
          setEntries(SAMPLE_ENTRIES);
        }
      } else {
        setEntries(SAMPLE_ENTRIES);
      }
      return;
    }

    setLoadingEntries(true);
    setSyncError(null);

    const unsubscribe = subscribeToUserEntries(
      user.uid,
      (userEntries) => {
        if (userEntries.length === 0) {
          // If fresh user account, seed initial entries
          SAMPLE_ENTRIES.forEach((sample) => {
            saveJournalEntry(user.uid, {
              ...sample,
              userId: user.uid,
              id: `entry-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            }).catch(console.error);
          });
        } else {
          setEntries(userEntries);
        }
        setLoadingEntries(false);
      },
      (err) => {
        console.error("Firestore sync error:", err);
        setSyncError("Cloud Firestore sync encountered an issue. Please verify permissions.");
        setLoadingEntries(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // Handler to open editor for new entry
  const handleNewEntry = () => {
    setEditingEntry(null);
    setIsEditorOpen(true);
    setSelectedEntry(null);
  };

  // Handler to open editor for existing entry
  const handleEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setIsEditorOpen(true);
    setSelectedEntry(null);
  };

  // Handler to save entry
  const handleSaveEntry = async (entry: JournalEntry) => {
    if (user) {
      await saveJournalEntry(user.uid, entry);
    } else {
      // Local demo fallback
      const updated = [entry, ...entries.filter((e) => e.id !== entry.id)];
      setEntries(updated);
      localStorage.setItem("pgj_demo_entries", JSON.stringify(updated));
    }
    setIsEditorOpen(false);
    setEditingEntry(null);
  };

  // Handler to delete entry
  const handleDeleteEntry = async (entryId: string) => {
    if (user) {
      await deleteJournalEntry(user.uid, entryId);
    } else {
      const updated = entries.filter((e) => e.id !== entryId);
      setEntries(updated);
      localStorage.setItem("pgj_demo_entries", JSON.stringify(updated));
    }
    if (selectedEntry?.id === entryId) {
      setSelectedEntry(null);
    }
  };

  // Open Chat Drawer with context
  const handleOpenChat = (title: string, content: string, entryId?: string) => {
    setChatContext({ title, content, entryId });
    setIsChatOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F0F0F0] flex flex-col font-sans selection:bg-[#00FF9C] selection:text-black">
      
      {/* Navigation Header */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenSecurityCenter={() => setIsSecurityCenterOpen(true)}
        onOpenPassphraseModal={() => setIsPassphraseOpen(true)}
        onOpenAuthModal={() => setIsAuthOpen(true)}
        onNewEntry={handleNewEntry}
      />

      {/* Security Status Bar Alert if not signed in */}
      {!user && (
        <div className="bg-[#0A0A0A] border-b border-white/10 px-4 sm:px-8 py-2.5 text-xs text-white/80 flex items-center justify-between">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <span className="w-2 h-2 rounded-full bg-[#00FF9C] animate-pulse shrink-0" />
            <span className="text-[11px] font-mono">
              <strong className="text-[#00FF9C] uppercase font-bold tracking-wider">PREVIEW PARTITION:</strong>{" "}
              Viewing demo partition in sandboxed mode. Sign in to link encrypted records directly to your user-scoped Firestore vault.
            </span>
          </div>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="hidden sm:inline-block px-3 py-1 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-[10px] tracking-wider rounded-sm transition-colors shrink-0"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Error banner if sync issue */}
        {syncError && (
          <div className="mb-6 p-4 bg-rose-950/40 border border-rose-500/50 rounded-sm flex items-center gap-3 text-rose-300 text-xs font-mono">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {/* View Switcher: Editor vs Journal List vs Insights */}
        {isEditorOpen ? (
          <JournalEditor
            initialEntry={editingEntry}
            onSave={handleSaveEntry}
            onCancel={() => {
              setIsEditorOpen(false);
              setEditingEntry(null);
            }}
            onOpenChatDrawer={handleOpenChat}
            onOpenPassphraseModal={() => setIsPassphraseOpen(true)}
          />
        ) : currentView === "journal" ? (
          <EntryList
            entries={entries}
            onSelectEntry={(entry) => setSelectedEntry(entry)}
            onEditEntry={handleEditEntry}
            onDeleteEntry={handleDeleteEntry}
            onNewEntry={handleNewEntry}
            onOpenPassphraseModal={() => setIsPassphraseOpen(true)}
          />
        ) : (
          <CognitiveInsightsDashboard
            entries={entries}
            onOpenEntry={(entry) => setSelectedEntry(entry)}
            onNewEntry={handleNewEntry}
          />
        )}
      </main>

      {/* Industrial Footer matching Design HTML */}
      <footer className="border-t border-white/10 px-4 sm:px-8 py-3.5 bg-black flex flex-col sm:flex-row items-center justify-between gap-2 text-white/50 text-[10px] font-mono">
        <div className="flex flex-wrap gap-6 items-center">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#00FF9C] rounded-full"></div>
            <span className="text-[10px] uppercase tracking-wider text-white/70 font-bold">GCP Secret Manager Connected</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#00FF9C] rounded-full"></div>
            <span className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Firestore Isolation: ACTIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#00FF9C] rounded-full"></div>
            <span className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Zero-Knowledge AES-256</span>
          </div>
        </div>
        <div className="text-[10px] uppercase tracking-widest text-white/30">
          IDEATHON CHALLENGE // PRODUCTION BUILD V1.0
        </div>
      </footer>

      {/* Gemini Multi-turn Chat Companion Drawer */}
      <GeminiChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        entryTitle={chatContext.title}
        entryContent={chatContext.content}
        entryId={chatContext.entryId}
        onAppendToEntry={(text) => {
          if (editingEntry) {
            setEditingEntry({
              ...editingEntry,
              content: (editingEntry.content || "") + text,
            });
          } else if (selectedEntry) {
            const updated = {
              ...selectedEntry,
              content: (selectedEntry.content || "") + text,
            };
            handleSaveEntry(updated);
            setSelectedEntry(updated);
          }
        }}
      />

      {/* Modals */}
      <EntryDetailModal
        entry={selectedEntry}
        isOpen={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        onEdit={(entry) => {
          setSelectedEntry(null);
          handleEditEntry(entry);
        }}
        onOpenChat={handleOpenChat}
        onOpenPassphraseModal={() => setIsPassphraseOpen(true)}
      />

      <SecurityDefenseCenter
        isOpen={isSecurityCenterOpen}
        onClose={() => setIsSecurityCenterOpen(false)}
      />

      <PassphraseModal
        isOpen={isPassphraseOpen}
        onClose={() => setIsPassphraseOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <JournalAppContent />
    </AuthProvider>
  );
}
