import React, { useState } from "react";
import {
  Search,
  Plus,
  Lock,
  Unlock,
  Sparkles,
  Calendar,
  Tag,
  Trash2,
  Edit3,
  Download,
  LayoutGrid,
  List,
  Filter,
  CheckCircle2,
  HeartPulse,
  Share2,
  FileText,
  Terminal,
} from "lucide-react";
import { JournalCategory, JournalEntry, SentimentType } from "../types";
import { useAuth } from "../context/AuthContext";

interface EntryListProps {
  entries: JournalEntry[];
  onSelectEntry: (entry: JournalEntry) => void;
  onEditEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (entryId: string) => void;
  onNewEntry: () => void;
  onOpenPassphraseModal: () => void;
}

const CATEGORIES: ("All" | JournalCategory)[] = [
  "All",
  "Brainstorming",
  "Personal Reflection",
  "Strategic Planning",
  "Gratitude & Wins",
  "Problem Solving",
  "Daily Log",
];

const SENTIMENTS: ("All" | SentimentType)[] = [
  "All",
  "Empowered",
  "Reflective",
  "Grateful",
  "Anxious",
  "Determined",
  "Creative",
  "Overwhelmed",
  "Optimistic",
  "Balanced",
];

export const EntryList: React.FC<EntryListProps> = ({
  entries,
  onSelectEntry,
  onEditEntry,
  onDeleteEntry,
  onNewEntry,
  onOpenPassphraseModal,
}) => {
  const { isVaultUnlocked } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | JournalCategory>("All");
  const [selectedSentiment, setSelectedSentiment] = useState<"All" | SentimentType>("All");
  const [onlyEncrypted, setOnlyEncrypted] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filtering
  const filteredEntries = entries.filter((entry) => {
    const matchesSearch =
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (entry.summary && entry.summary.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.content && entry.content.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (entry.tags && entry.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesCategory = selectedCategory === "All" || entry.category === selectedCategory;
    const matchesSentiment = selectedSentiment === "All" || entry.sentiment === selectedSentiment;
    const matchesEncrypted = !onlyEncrypted || entry.isEncrypted;

    return matchesSearch && matchesCategory && matchesSentiment && matchesEncrypted;
  });

  const exportEntry = (entry: JournalEntry, format: "md" | "json") => {
    let content = "";
    let filename = `${entry.title.replace(/\s+/g, "_")}_${new Date(entry.createdAt).toISOString().slice(0, 10)}`;

    if (format === "json") {
      content = JSON.stringify(entry, null, 2);
      filename += ".json";
    } else {
      content = `# ${entry.title}\n\n**Category:** ${entry.category || "General"}  \n**Date:** ${new Date(entry.createdAt).toLocaleString()}  \n**Sentiment:** ${entry.sentiment || "N/A"} (Mood Score: ${entry.moodScore || "N/A"}/10)\n\n## Content\n\n${entry.content}\n\n${entry.summary ? `## AI Summary\n\n${entry.summary}\n` : ""}${entry.actionItems && entry.actionItems.length > 0 ? `\n## Action Items\n\n${entry.actionItems.map((a) => `- [ ] ${a}`).join("\n")}\n` : ""}`;
      filename += ".md";
    }

    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Search and Filters Header */}
      <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-sm shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="SEARCH ENTRIES, AI SUMMARIES, TAGS, DIRECTIVES..."
              className="w-full bg-[#050505] border border-white/10 focus:border-[#00FF9C] focus:ring-1 focus:ring-[#00FF9C] rounded-sm pl-10 pr-4 py-2.5 text-xs text-white placeholder:text-white/30 outline-none transition-all font-mono uppercase tracking-wider"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center p-0.5 bg-black rounded-sm border border-white/10">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-xs transition-all ${
                  viewMode === "grid" ? "bg-[#00FF9C] text-black shadow-sm" : "text-white/50 hover:text-white"
                }`}
                title="Grid view"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-xs transition-all ${
                  viewMode === "list" ? "bg-[#00FF9C] text-black shadow-sm" : "text-white/50 hover:text-white"
                }`}
                title="List view"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* New Entry Button */}
            <button
              id="new-entry-main-btn"
              onClick={onNewEntry}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase text-xs tracking-wider rounded-sm transition-all shadow-md shrink-0 active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>New Reflection</span>
            </button>
          </div>
        </div>

        {/* Category & Filter chips */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
          
          {/* Categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 text-[10px] font-mono uppercase tracking-wider transition-all whitespace-nowrap rounded-sm ${
                  selectedCategory === cat
                    ? "bg-[#00FF9C] text-black font-black shadow-sm"
                    : "bg-[#050505] border border-white/10 text-white/60 hover:text-white hover:border-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Encrypted Only Toggle */}
          <button
            onClick={() => setOnlyEncrypted(!onlyEncrypted)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-[10px] font-mono uppercase tracking-wider border transition-all ${
              onlyEncrypted
                ? "bg-[#00FF9C]/10 border-[#00FF9C] text-[#00FF9C] font-bold"
                : "bg-[#050505] border-white/10 text-white/50 hover:text-white"
            }`}
          >
            <Lock className="w-3 h-3 text-[#00FF9C]" />
            <span>Vault Encrypted Only</span>
          </button>
        </div>
      </div>

      {/* Entries List / Grid */}
      {filteredEntries.length === 0 ? (
        <div className="bg-[#0A0A0A] border border-white/10 rounded-sm p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-sm bg-[#050505] border border-white/10 flex items-center justify-center mx-auto text-[#00FF9C]">
            <Terminal className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-black text-xl text-white uppercase tracking-tight">No Journal Records Detected</h3>
            <p className="text-xs font-mono text-white/50">
              {entries.length === 0
                ? "Vault partition empty. Initialize your first reflection or brainstorm with Gemini."
                : "No entries match your active search and filter criteria."}
            </p>
          </div>
          <button
            onClick={onNewEntry}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#00FF9C] hover:bg-[#00FF9C]/90 text-black font-black uppercase rounded-sm text-xs tracking-wider transition-all shadow-md"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Create First Entry</span>
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              onClick={() => onSelectEntry(entry)}
              className="bg-[#0A0A0A] border border-white/10 hover:border-[#00FF9C]/60 rounded-sm p-5 flex flex-col justify-between space-y-4 cursor-pointer transition-all hover:bg-[#080808] group relative"
            >
              <div className="space-y-3">
                {/* Header tags & badges */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded-xs bg-[#050505] border border-white/10 text-[#00FF9C] font-mono font-bold text-[10px] uppercase tracking-wider">
                    {entry.category || "General"}
                  </span>
                  
                  <div className="flex items-center gap-1.5">
                    {entry.isEncrypted && (
                      <span
                        className="px-1.5 py-0.5 rounded-xs bg-[#00FF9C]/10 text-[#00FF9C] border border-[#00FF9C]/30 text-[9px] font-mono uppercase tracking-wider flex items-center gap-1"
                        title="Zero-Knowledge AES-256 Encrypted"
                      >
                        <Lock className="w-2.5 h-2.5" />
                        AES-256
                      </span>
                    )}
                    {entry.sentiment && (
                      <span className="px-2 py-0.5 rounded-xs bg-white/5 border border-white/10 text-white/80 text-[10px] font-mono uppercase tracking-wider font-bold">
                        {entry.sentiment}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-black text-base text-white uppercase tracking-tight group-hover:text-[#00FF9C] transition-colors line-clamp-2 leading-snug">
                  {entry.title}
                </h3>

                {/* Summary or Snippet */}
                {entry.summary ? (
                  <div className="bg-[#050505] p-3 rounded-xs border-l-2 border-[#00FF9C] border-y border-r border-white/5">
                    <p className="text-xs text-white/80 line-clamp-3 leading-relaxed font-sans">
                      "{entry.summary}"
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-white/50 line-clamp-3 leading-relaxed font-mono">
                    {entry.isEncrypted
                      ? "🔒 [CIPHERTEXT SEALED: AES-256-GCM]"
                      : entry.content}
                  </p>
                )}

                {/* Tags */}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1 font-mono">
                    {entry.tags.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="text-[9px] uppercase px-1.5 py-0.5 rounded-xs bg-[#050505] border border-white/10 text-white/50"
                      >
                        #{t}
                      </span>
                    ))}
                    {entry.tags.length > 3 && (
                      <span className="text-[9px] text-white/30 font-mono">+{entry.tags.length - 3}</span>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/40">
                <div className="flex items-center gap-1.5 uppercase">
                  <Calendar className="w-3 h-3 text-[#00FF9C]" />
                  <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => exportEntry(entry, "md")}
                    className="p-1.5 hover:text-white rounded-xs hover:bg-white/10"
                    title="Export Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onEditEntry(entry)}
                    className="p-1.5 hover:text-[#00FF9C] rounded-xs hover:bg-white/10"
                    title="Edit entry"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 hover:text-rose-400 rounded-xs hover:bg-white/10"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="bg-[#0A0A0A] border border-white/10 rounded-sm overflow-hidden divide-y divide-white/10">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              onClick={() => onSelectEntry(entry)}
              className="p-4 hover:bg-[#080808] transition-colors flex items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-white uppercase tracking-tight group-hover:text-[#00FF9C] transition-colors truncate">
                    {entry.title}
                  </span>
                  {entry.isEncrypted && <Lock className="w-3 h-3 text-[#00FF9C] shrink-0" />}
                  {entry.sentiment && (
                    <span className="px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider font-bold rounded-xs bg-[#00FF9C]/10 text-[#00FF9C] border border-[#00FF9C]/30">
                      {entry.sentiment}
                    </span>
                  )}
                </div>
                <p className="text-xs text-white/50 truncate font-mono">
                  {entry.summary ? `Summary: ${entry.summary}` : entry.content}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0" onClick={(e) => e.stopPropagation()}>
                <span className="text-[10px] text-white/40 font-mono hidden sm:inline uppercase">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => exportEntry(entry, "md")}
                    className="p-1.5 hover:text-white rounded-xs hover:bg-white/10 text-white/50"
                    title="Export Markdown"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onEditEntry(entry)}
                    className="p-1.5 hover:text-[#00FF9C] rounded-xs hover:bg-white/10 text-white/50"
                    title="Edit entry"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 hover:text-rose-400 rounded-xs hover:bg-white/10 text-white/50"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
