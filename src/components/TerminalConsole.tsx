import React, { useState, useRef, useEffect } from "react";
import { Terminal, Send, ShieldAlert, Sparkles } from "lucide-react";
import { TerminalLine } from "../types";

export default function TerminalConsole() {
  const [history, setHistory] = useState<TerminalLine[]>([
    { type: "system", text: "⚙️ MARK XXXIX-OR DOSSIER SHELL [V39.4.0]" },
    { type: "system", text: "Authorized access confirmed. Core automation routine active." },
    { type: "system", text: "Run 'neofetch' for system details or 'python main.py' to trigger scrapers." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const newLines = [...history, { type: "input" as const, text: trimmed }];
    setHistory(newLines);
    setInput("");

    if (trimmed.toLowerCase() === "clear") {
      setHistory([]);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/terminal-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: trimmed })
      });
      const data = await res.json();
      
      if (data.error) {
        setHistory(prev => [
          ...prev,
          { type: "output", text: `[SYSTEM ERROR] ${data.error}` }
        ]);
      } else {
        setHistory(prev => [
          ...prev,
          { type: "output", text: data.output }
        ]);
      }
    } catch (err: any) {
      setHistory(prev => [
        ...prev,
        { type: "output", text: `[FATAL] System integration link interrupted.` }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Console Header */}
      <div className="flex items-center justify-between px-5 py-3 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Dossier Sandbox Link
          </span>
        </div>
        <div className="flex space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white/10 block"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-white/20 block"></span>
          <span className="w-2.5 h-2.5 rounded-full bg-gold/50 block"></span>
        </div>
      </div>

      {/* Terminal Content */}
      <div 
        ref={scrollRef}
        className="flex-1 p-5 font-mono text-[11px] overflow-y-auto space-y-3.5 scrollbar-thin"
      >
        {history.map((line, idx) => (
          <div key={`term-${idx}`} className="whitespace-pre-wrap leading-relaxed">
            {line.type === "input" && (
              <div className="flex items-start space-x-1.5 text-white/90">
                <span className="text-gold/90">mark39@starboost:~$</span>
                <span className="font-medium">{line.text}</span>
              </div>
            )}
            {line.type === "system" && (
              <div className="text-gold/80 flex items-start space-x-2">
                <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-gold/60" />
                <span className="italic">{line.text}</span>
              </div>
            )}
            {line.type === "output" && (
              <div className="text-white/60 pl-4 border-l border-white/10">
                {line.text.startsWith("[AI RESPONSE]") ? (
                  <div className="text-white/80">
                    <div className="flex items-center space-x-1.5 text-gold mb-1 font-semibold text-[10px] uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Assistant Output:</span>
                    </div>
                    {line.text.replace("[AI RESPONSE]\n", "")}
                  </div>
                ) : (
                  line.text
                )}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center space-x-2 text-gold animate-pulse pl-4">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce delay-75">●</span>
            <span className="animate-bounce delay-150">●</span>
            <span className="text-[10px] tracking-wider uppercase font-semibold">Core processing command matrix...</span>
          </div>
        )}
      </div>

      {/* Terminal Input */}
      <form onSubmit={handleSubmit} className="p-3 bg-[#121212] border-t border-white/10">
        <div className="flex items-center space-x-2.5 bg-black border border-white/10 rounded-lg px-3.5 py-2 focus-within:border-gold/45 transition-all">
          <span className="font-mono text-xs text-gold/80 select-none">mark39:~$</span>
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="Review command options (e.g., neofetch, ls, help)..."
            className="flex-1 bg-transparent font-mono text-xs text-white/90 focus:outline-none placeholder-white/20 disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="text-gold hover:text-white disabled:opacity-30 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
