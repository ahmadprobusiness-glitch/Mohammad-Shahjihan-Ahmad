import React, { useState, useEffect } from "react";
import { Database, Plus, Trash2, Loader2, Sparkles } from "lucide-react";
import { MemoryItem } from "../types";

export default function MemoryManager() {
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [category, setCategory] = useState("");
  const [fact, setFact] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const fetchMemories = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/memory");
      const data = await res.json();
      setMemories(data.memories || []);
    } catch (err) {
      console.error("Failed to load assistant memories", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !fact.trim()) return;

    setIsAdding(true);
    try {
      const res = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, fact })
      });
      const data = await res.json();
      if (data.success) {
        setCategory("");
        setFact("");
        fetchMemories();
      }
    } catch (err) {
      console.error("Failed to append memory block", err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/memory/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        fetchMemories();
      }
    } catch (err) {
      console.error("Failed to delete memory block", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <Database className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Dossier Memory Banks
          </span>
        </div>
        <button 
          onClick={fetchMemories}
          className="text-[10px] font-mono text-gold hover:text-white uppercase tracking-wider transition-colors cursor-pointer"
        >
          Sync Status
        </button>
      </div>

      {/* Memory List */}
      <div className="flex-1 p-5 overflow-y-auto space-y-3.5 scrollbar-thin">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-32 text-gold/80 animate-pulse">
            <Loader2 className="w-6 h-6 animate-spin text-gold mb-1" />
            <span className="text-[10px] font-mono uppercase tracking-wider">Retrieving neural weights...</span>
          </div>
        ) : memories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-white/30 font-mono text-xs text-center max-w-[260px] mx-auto leading-relaxed">
            Memory banks empty. Log operator instructions or details below.
          </div>
        ) : (
          <div className="space-y-3">
            {memories.map((m, idx) => (
              <div 
                key={`mem-${m.id}-${idx}`}
                className="flex items-start justify-between p-3 bg-black border border-white/10 rounded-lg group hover:border-gold/35 transition-all"
              >
                <div className="space-y-2 min-w-0 flex-1 pr-2">
                  <div className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-gold/5 border border-gold/30 text-[9px] font-mono text-gold uppercase font-semibold tracking-wider">
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{m.category}</span>
                  </div>
                  <p className="text-[11px] text-white/80 font-mono pl-0.5 leading-relaxed break-words">
                    {m.fact}
                  </p>
                </div>
                <button 
                  onClick={() => handleDelete(m.id)}
                  className="p-1 text-white/30 hover:text-red-400 rounded opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                  title="Purge Memory"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Area */}
      <form onSubmit={handleAdd} className="p-4 bg-[#121212] border-t border-white/10 space-y-3">
        <div className="grid grid-cols-3 gap-2.5">
          <input 
            type="text"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={isAdding}
            placeholder="Category"
            className="col-span-1 bg-black border border-white/10 focus:border-gold/45 rounded-lg px-2.5 py-2 text-xs text-white placeholder-white/20 focus:outline-none"
          />
          <input 
            type="text"
            required
            value={fact}
            onChange={(e) => setFact(e.target.value)}
            disabled={isAdding}
            placeholder="Fact or preference..."
            className="col-span-2 bg-black border border-white/10 focus:border-gold/45 rounded-lg px-2.5 py-2 text-xs text-white placeholder-white/20 focus:outline-none"
          />
        </div>
        <button 
          type="submit"
          disabled={isAdding || !category.trim() || !fact.trim()}
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-2.5 bg-gold/10 hover:bg-gold/20 border border-gold/30 hover:border-gold text-gold text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer"
        >
          {isAdding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          <span>Append to memory bank</span>
        </button>
      </form>
    </div>
  );
}
