import React, { useState } from "react";
import { Play, Sparkles, Compass, Cpu, FileJson, Layers, Database, CirclePlay, Loader2, CheckCircle2 } from "lucide-react";
import { AgentStep } from "../types";

export default function AgentPlanner() {
  const [goal, setGoal] = useState("");
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number | null>(null);

  const sampleGoals = [
    "Research web engineering frameworks and write a main.py scraper blueprint",
    "Inspect current workspace memories and draft a config profile schema",
    "Audit system latency logs, trace micro-actions, and design diagnostics test"
  ];

  const handlePlan = async (selectedGoal?: string) => {
    const finalGoal = selectedGoal || goal.trim();
    if (!finalGoal) return;

    setSteps([]);
    setCurrentStepIdx(null);
    setIsPlanning(true);

    try {
      const res = await fetch("/api/plan-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: finalGoal })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Add status "pending" to each step
      const formattedSteps = (data.steps || []).map((s: any) => ({
        ...s,
        status: "pending" as const
      }));
      setSteps(formattedSteps);
    } catch (err: any) {
      alert(`[PLANNING ERROR] Failed to construct pipeline: ${err.message}`);
    } finally {
      setIsPlanning(false);
    }
  };

  const executePlan = async () => {
    if (steps.length === 0 || isExecuting) return;

    setIsExecuting(true);
    const updatedSteps = [...steps];
    const previousOutputs: any[] = [];

    for (let i = 0; i < updatedSteps.length; i++) {
      setCurrentStepIdx(i);
      updatedSteps[i].status = "running";
      setSteps([...updatedSteps]);

      try {
        const res = await fetch("/api/run-agent-step", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            step: updatedSteps[i],
            previousOutputs
          })
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        updatedSteps[i].status = "completed";
        updatedSteps[i].output = data.output;
        updatedSteps[i].synthesis = data.synthesis;

        previousOutputs.push({
          stepId: updatedSteps[i].id,
          name: updatedSteps[i].name,
          output: data.output,
          synthesis: data.synthesis
        });
      } catch (err: any) {
        updatedSteps[i].status = "failed";
        updatedSteps[i].synthesis = `Execution error: ${err.message}`;
        setSteps([...updatedSteps]);
        break; // Stop running
      }

      setSteps([...updatedSteps]);
      // Short delay for visual polish
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    setIsExecuting(false);
    setCurrentStepIdx(null);
  };

  const getToolIcon = (tool: string) => {
    switch (tool) {
      case "web_search":
        return <Compass className="w-4 h-4 text-emerald-400" />;
      case "memory_retrieval":
        return <Database className="w-4 h-4 text-yellow-400" />;
      case "file_creation":
        return <FileJson className="w-4 h-4 text-purple-400" />;
      case "code_execution":
        return <Cpu className="w-4 h-4 text-cyan-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <Layers className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Autonomous Step Planner
          </span>
        </div>
        {steps.length > 0 && !isPlanning && !isExecuting && (
          <button 
            onClick={executePlan}
            className="flex items-center space-x-1.5 px-3 py-1 bg-gold/10 border border-gold/40 text-gold text-[10px] uppercase tracking-wider font-mono rounded hover:bg-gold/20 transition-all cursor-pointer"
          >
            <CirclePlay className="w-3.5 h-3.5" />
            <span>Execute Routine</span>
          </button>
        )}
      </div>

      {/* Goal Creator */}
      <div className="p-5 bg-black/20 border-b border-white/10 space-y-4">
        <div className="flex space-x-2.5">
          <input 
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={isPlanning || isExecuting}
            placeholder="Assign automation instructions (e.g. Research scrapers, verify output)..."
            className="flex-1 bg-black border border-white/10 focus:border-gold/45 rounded-lg px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none"
          />
          <button 
            onClick={() => handlePlan()}
            disabled={isPlanning || isExecuting || !goal.trim()}
            className="flex items-center space-x-1.5 px-4.5 py-2 bg-gold/10 hover:bg-gold/20 border border-gold/30 hover:border-gold text-gold text-xs font-mono uppercase tracking-wider rounded-lg disabled:opacity-30 transition-all cursor-pointer"
          >
            {isPlanning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>Plan</span>
          </button>
        </div>

        {/* Quick Samples */}
        <div className="space-y-2">
          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block">Core Scenarios:</span>
          <div className="flex flex-col gap-1.5">
            {sampleGoals.map((g, idx) => (
              <button 
                key={`goal-${idx}-${g.substring(0, 10)}`}
                disabled={isPlanning || isExecuting}
                onClick={() => {
                  setGoal(g);
                  handlePlan(g);
                }}
                className="text-left text-[10px] font-mono text-white/50 hover:text-gold truncate transition-colors cursor-pointer"
              >
                ⚡ &quot;{g}&quot;
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Pipeline Viewer */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 scrollbar-thin">
        {isPlanning && (
          <div className="flex flex-col items-center justify-center h-48 space-y-3 text-gold/80 animate-pulse">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
            <span className="text-xs font-mono uppercase tracking-wider">Compiling tactical agent routine...</span>
          </div>
        )}

        {!isPlanning && steps.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-center px-6">
            <Layers className="w-8 h-8 text-white/20 mb-2.5" />
            <p className="text-xs text-white/40 font-mono leading-relaxed max-w-[320px]">
              No active routine loaded. Enter a mission goal to map sub-orbital action pipelines.
            </p>
          </div>
        )}

        {!isPlanning && steps.length > 0 && (
          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div 
                key={`ap-step-${step.id}-${idx}`} 
                className={`border rounded-lg p-4 transition-all ${
                  step.status === "running"
                    ? "bg-gold/5 border-gold shadow-[0_0_15px_rgba(212,175,55,0.08)]"
                    : step.status === "completed"
                    ? "bg-black/20 border-white/10"
                    : "bg-black/5 border-white/5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <span className={`w-5.5 h-5.5 rounded-full flex items-center justify-center text-[10px] font-bold font-mono border ${
                      step.status === "completed"
                        ? "bg-gold/10 border-gold/40 text-gold"
                        : step.status === "running"
                        ? "bg-gold border-gold text-black animate-pulse font-extrabold"
                        : "bg-black border-white/10 text-white/30"
                    }`}>
                      {step.status === "completed" ? "✓" : step.id}
                    </span>
                    <span className={`text-xs font-semibold tracking-wide ${
                      step.status === "running" ? "text-gold" : "text-white/90"
                    }`}>
                      {step.name}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5 px-2 py-0.5 bg-black border border-white/10 rounded text-[9px] font-mono text-white/50 tracking-wider">
                    {getToolIcon(step.tool)}
                    <span>{step.tool.toUpperCase()}</span>
                  </div>
                </div>

                <p className="text-[11px] text-white/60 mt-2 pl-8 leading-relaxed">
                  {step.description}
                </p>

                {/* Step Logs / Synthesis outputs */}
                {step.output && (
                  <div className="mt-3 ml-8 space-y-2 border-l border-gold/30 pl-3">
                    <div className="bg-black border border-white/10 rounded p-2.5 text-[10px] font-mono text-white/50 leading-normal max-h-24 overflow-y-auto">
                      <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold block mb-1">Execution Log:</span>
                      {step.output}
                    </div>
                    {step.synthesis && (
                      <div className="text-[11px] text-gold font-serif italic bg-gold/5 border border-gold/10 rounded p-2.5 flex items-start space-x-2">
                        <Sparkles className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                        <span>{step.synthesis}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
