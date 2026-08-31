import React, { useState } from "react";
import {
  Sparkles,
  HeartPulse,
  CheckSquare,
  Square,
  Lightbulb,
  Compass,
  Tag,
  TrendingUp,
  Award,
  ArrowRight,
  Shield,
  Terminal,
  Activity,
} from "lucide-react";
import { JournalEntry, SentimentType } from "../types";

interface CognitiveInsightsDashboardProps {
  entries: JournalEntry[];
  onOpenEntry: (entry: JournalEntry) => void;
  onNewEntry: () => void;
}

export const CognitiveInsightsDashboard: React.FC<CognitiveInsightsDashboardProps> = ({
  entries,
  onOpenEntry,
  onNewEntry,
}) => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  const toggleTask = (key: string) => {
    setCompletedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Compute aggregate statistics
  const totalEntries = entries.length;
  const encryptedCount = entries.filter((e) => e.isEncrypted).length;
  const totalWords = entries.reduce((acc, curr) => acc + (curr.wordCount || curr.content?.split(/\s+/).length || 0), 0);

  const moodScores = entries.filter((e) => e.moodScore).map((e) => e.moodScore as number);
  const avgMood = moodScores.length > 0 ? (moodScores.reduce((a, b) => a + b, 0) / moodScores.length).toFixed(1) : "—";

  // Sentiment counts
  const sentimentCounts: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.sentiment) {
      sentimentCounts[e.sentiment] = (sentimentCounts[e.sentiment] || 0) + 1;
    }
  });

  // Collect action items
  const allActionItems: { id: string; text: string; entryTitle: string; entryId: string }[] = [];
  entries.forEach((e) => {
    if (e.actionItems && Array.isArray(e.actionItems)) {
      e.actionItems.forEach((item, idx) => {
        allActionItems.push({
          id: `${e.id}-act-${idx}`,
          text: item,
          entryTitle: e.title,
          entryId: e.id,
        });
      });
    }
  });

  // Collect cognitive reframes
  const allReframes: { reframe: string; entryTitle: string; entryId: string }[] = [];
  entries.forEach((e) => {
    if (e.cognitiveReframes && Array.isArray(e.cognitiveReframes)) {
      e.cognitiveReframes.forEach((rf) => {
        allReframes.push({
          reframe: rf,
          entryTitle: e.title,
          entryId: e.id,
        });
      });
    }
  });

  // Collect Key Decisions
  const allDecisions: { decision: string; entryTitle: string; date: string }[] = [];
  entries.forEach((e) => {
    if (e.keyDecisions && Array.isArray(e.keyDecisions)) {
      e.keyDecisions.forEach((dec) => {
        allDecisions.push({
          decision: dec,
          entryTitle: e.title,
          date: new Date(e.createdAt).toLocaleDateString(),
        });
      });
    }
  });

  // Collect tags
  const tagCounts: Record<string, number> = {};
  entries.forEach((e) => {
    if (e.tags && Array.isArray(e.tags)) {
      e.tags.forEach((t) => {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      });
    }
  });

  const topTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Header section with Bold Typography */}
      <div className="bg-[#0A0A0A] border border-white/10 p-6 sm:p-8 rounded-sm">
        <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#00FF9C] font-bold mb-1">
          ANALYTICS ENGINE // SYNTHESIS MATRIX
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter uppercase text-white leading-none">
          Cognitive Reflection Insights
        </h2>
        <p className="text-xs font-mono text-white/50 mt-2 max-w-2xl">
          Automated sentiment spectrums, emotional wellness telemetry, aggregated action checklists, and cognitive growth patterns generated across all journal entries.
        </p>
      </div>

      {/* Top Banner Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-white/40 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">
            <span>Total Journal Logs</span>
            <Terminal className="w-4 h-4 text-[#00FF9C]" />
          </div>
          <div className="text-4xl font-black font-sans text-white">{totalEntries}</div>
          <div className="text-[10px] font-mono text-white/50 mt-1">
            {encryptedCount} zero-knowledge encrypted
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-white/40 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">
            <span>Average Mood Index</span>
            <HeartPulse className="w-4 h-4 text-[#00FF9C]" />
          </div>
          <div className="text-4xl font-black font-sans text-[#00FF9C]">
            {avgMood}
            <span className="text-sm text-white/30 font-mono font-normal"> /10</span>
          </div>
          <div className="text-[10px] font-mono text-white/50 mt-1">
            Calculated across reflective entries
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-white/40 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">
            <span>Action Items</span>
            <CheckSquare className="w-4 h-4 text-[#00FF9C]" />
          </div>
          <div className="text-4xl font-black font-sans text-white">{allActionItems.length}</div>
          <div className="text-[10px] font-mono text-white/50 mt-1">
            {Object.values(completedTasks).filter(Boolean).length} tasks marked complete
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-sm shadow-sm">
          <div className="flex items-center justify-between text-white/40 text-[10px] font-mono uppercase tracking-widest mb-2 font-bold">
            <span>Total Volume</span>
            <Activity className="w-4 h-4 text-[#00FF9C]" />
          </div>
          <div className="text-4xl font-black font-sans text-white">{totalWords.toLocaleString()}</div>
          <div className="text-[10px] font-mono text-white/50 mt-1">
            Words authored across reflections
          </div>
        </div>

      </div>

      {/* Grid: Sentiment breakdown & Action Items Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Sentiments & Top Themes */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Sentiment Distribution */}
          <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold">
                Emotional Spectrum
              </div>
              <span className="text-[10px] font-mono text-white/40">GEMINI CLASSIFICATION</span>
            </div>

            {Object.keys(sentimentCounts).length === 0 ? (
              <p className="text-xs font-mono text-white/40 italic py-4 text-center">
                No sentiment data extracted yet. Write an entry and run Gemini Analyze.
              </p>
            ) : (
              <div className="space-y-3">
                {Object.entries(sentimentCounts).map(([sent, count]) => {
                  const percent = Math.round((count / totalEntries) * 100);
                  return (
                    <div key={sent} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-white font-bold uppercase">{sent}</span>
                        <span className="text-[#00FF9C]">{count} entries ({percent}%)</span>
                      </div>
                      <div className="h-2 bg-[#050505] rounded-xs overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-[#00FF9C] transition-all"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Key Decisions / Breakthroughs */}
          <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold">
                Strategic Decisions Timeline
              </div>
              <Award className="w-4 h-4 text-[#00FF9C]" />
            </div>

            {allDecisions.length === 0 ? (
              <p className="text-xs font-mono text-white/40 italic py-4 text-center">
                No strategic breakthroughs logged yet.
              </p>
            ) : (
              <div className="space-y-3">
                {allDecisions.slice(0, 5).map((dec, idx) => (
                  <div key={idx} className="p-3 bg-[#050505] border-l-2 border-[#00FF9C] border-y border-r border-white/5 rounded-xs space-y-1">
                    <p className="text-xs font-mono text-white/90 leading-relaxed font-bold">
                      "{dec.decision}"
                    </p>
                    <div className="flex items-center justify-between text-[9px] font-mono text-white/40 pt-1">
                      <span className="truncate max-w-[180px]">{dec.entryTitle}</span>
                      <span>{dec.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Tags */}
          {topTags.length > 0 && (
            <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-sm space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold border-b border-white/10 pb-2">
                Active Thought Clusters
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {topTags.map(([tag, count]) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 text-[10px] uppercase rounded-xs bg-[#050505] border border-white/10 text-white/80 flex items-center gap-1.5"
                  >
                    <span>#{tag}</span>
                    <span className="text-[#00FF9C] font-bold">({count})</span>
                  </span>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Action Checklist & Cognitive Reframes */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Action Items Checklist */}
          <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold">
                  Aggregated Tactical Checklist
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight text-white mt-0.5">
                  Actionable Steps From Reflections
                </h3>
              </div>
              <span className="px-2 py-0.5 bg-[#00FF9C]/10 border border-[#00FF9C]/30 text-[#00FF9C] text-[10px] font-mono font-bold uppercase rounded-xs">
                {allActionItems.length} TASKS
              </span>
            </div>

            {allActionItems.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-xs font-mono text-white/40">
                  No action items extracted. Gemini will automatically parse tasks when you analyze reflections.
                </p>
                <button
                  onClick={onNewEntry}
                  className="px-3 py-1.5 bg-[#00FF9C] text-black font-black uppercase text-[10px] tracking-wider rounded-sm"
                >
                  Create New Reflection
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {allActionItems.map((item) => {
                  const isDone = completedTasks[item.id];
                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleTask(item.id)}
                      className={`p-3 rounded-xs border cursor-pointer transition-all flex items-start gap-3 ${
                        isDone
                          ? "bg-[#050505]/40 border-white/5 opacity-50"
                          : "bg-[#050505] border-white/10 hover:border-[#00FF9C]/40"
                      }`}
                    >
                      <button className="mt-0.5 text-[#00FF9C] shrink-0">
                        {isDone ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-white/30" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-mono leading-relaxed ${isDone ? "line-through text-white/40" : "text-white font-medium"}`}>
                          {item.text}
                        </p>
                        <p className="text-[9px] font-mono text-white/30 mt-1 uppercase truncate">
                          Source: {item.entryTitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Cognitive Reframes & Mindset Shifts */}
          <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#00FF9C] font-bold">
                  Mindset Architecture
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight text-white mt-0.5">
                  Cognitive Reframes
                </h3>
              </div>
              <Compass className="w-5 h-5 text-[#00FF9C]" />
            </div>

            {allReframes.length === 0 ? (
              <p className="text-xs font-mono text-white/40 italic py-6 text-center">
                Cognitive reframes will populate here when Gemini suggests psychological reframing during journaling.
              </p>
            ) : (
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
                {allReframes.map((rf, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-[#050505] border-l-4 border-[#00FF9C] border-y border-r border-white/5 rounded-xs space-y-1.5"
                  >
                    <p className="text-xs font-mono text-white/90 leading-relaxed font-bold">
                      "{rf.reframe}"
                    </p>
                    <div className="text-[9px] font-mono text-white/40 uppercase truncate">
                      Extracted from: {rf.entryTitle}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
