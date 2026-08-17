import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Wifi, 
  Layers, 
  Database, 
  FileUp, 
  Terminal as TerminalIcon, 
  ShieldAlert, 
  Clock, 
  Volume2, 
  HelpCircle,
  TrendingUp,
  Brain,
  Sparkles,
  Users,
  Eye,
  Heart
} from "lucide-react";
import TerminalConsole from "./components/TerminalConsole";
import VoicePanel from "./components/VoicePanel";
import AgentPlanner from "./components/AgentPlanner";
import MemoryManager from "./components/MemoryManager";
import FileAnalyzer from "./components/FileAnalyzer";
import OperatorHub from "./components/OperatorHub";
import VisionPanel from "./components/VisionPanel";
import CompanionCore from "./components/CompanionCore";
import SecurityCore from "./components/SecurityCore";

export default function App() {
  const [activeTab, setActiveTab] = useState<"terminal" | "agent" | "vision" | "memory" | "analyzer" | "operators" | "companion" | "security">("companion");
  const [currentTime, setCurrentTime] = useState("");
  const [systemUptime, setSystemUptime] = useState("02:14:00");
  const [cpuUsage, setCpuUsage] = useState(12);
  const [memoryUsage, setMemoryUsage] = useState(4.2);
  const [latency, setLatency] = useState(12);
  const [syncKey, setSyncKey] = useState(0);

  // Clock Update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulate fluctuations in system metrics to make HUD feel fully alive
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage(Math.floor(Math.random() * 15) + 8); // 8% - 23%
      setLatency(Math.floor(Math.random() * 6) + 10); // 10ms - 15ms
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const triggerMemorySync = () => {
    // Incrementing a syncKey triggers a refresh on child components if needed
    setSyncKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#E0E0E0] flex flex-col font-sans select-none overflow-x-hidden relative">
      
      {/* Background Typographic Element */}
      <div className="absolute -right-16 -bottom-16 text-[500px] leading-none font-serif font-bold text-white/[0.02] select-none pointer-events-none italic z-0">
        39
      </div>

      {/* 1. TOP ELEGANT MASTHEAD */}
      <header className="relative bg-[#0E0E0E] border-b border-white/10 px-8 py-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6 shadow-xl z-10">
        
        {/* Branding Title */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="absolute -inset-1 rounded bg-gold/10 blur-sm animate-pulse" />
            <div className="relative p-2.5 bg-black border border-white/10 text-gold rounded-sm">
              <Brain className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.45em] text-gold font-semibold">
              Technical Dossier / Vol. 39
            </p>
            <div className="flex items-center space-x-2.5 mt-0.5">
              <h1 className="font-serif italic font-bold text-3xl text-white tracking-tight leading-none">
                Mark XXXIX
              </h1>
              <span className="text-xl font-sans font-light text-white/40 tracking-wider">— OR</span>
              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/15 text-[9px] font-mono text-white/60 tracking-wider">
                STABLE CORE
              </span>
            </div>
          </div>
        </div>

        {/* Minimalist Telemetry HUD */}
        <div className="flex flex-wrap items-center gap-4 md:gap-5 text-xs font-mono">
          {/* CPU Indicator */}
          <div className="flex flex-col items-start bg-white/[0.02] border border-white/10 rounded px-3 py-1.5 min-w-[100px]">
            <span className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">CPU CORE</span>
            <div className="flex items-center space-x-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
              <span className="text-white font-medium">{cpuUsage}% LOAD</span>
            </div>
          </div>

          {/* Memory Indicator */}
          <div className="flex flex-col items-start bg-white/[0.02] border border-white/10 rounded px-3 py-1.5 min-w-[100px]">
            <span className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">MEM UTIL</span>
            <div className="flex items-center space-x-1.5">
              <span className="text-white font-medium">{memoryUsage} GB</span>
            </div>
          </div>

          {/* Network Latency */}
          <div className="flex flex-col items-start bg-white/[0.02] border border-white/10 rounded px-3 py-1.5 min-w-[100px]">
            <span className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">LATENCY</span>
            <div className="flex items-center space-x-1.5">
              <span className="text-white font-medium">{latency} ms</span>
            </div>
          </div>

          {/* Local Clock */}
          <div className="flex flex-col items-start bg-white/[0.02] border border-white/10 rounded px-4 py-1.5 min-w-[150px]">
            <span className="text-[9px] text-white/40 uppercase tracking-wider mb-0.5">SYSTEM TIME</span>
            <span className="text-gold font-medium tracking-wide">
              {currentTime || "Loading..."}
            </span>
          </div>
        </div>
      </header>

      {/* 2. MAIN SYSTEM LAYOUT */}
      <main className="flex-1 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-0 overflow-hidden relative z-10">
        
        {/* Left Side: Constant Voice Panel (Communications Loop) */}
        <section className="lg:col-span-5 h-[500px] lg:h-auto min-h-0 flex flex-col">
          <VoicePanel onMemoryTrigger={triggerMemorySync} />
        </section>

        {/* Right Side: Tabbed Subsystems */}
        <section className="lg:col-span-7 flex flex-col h-[600px] lg:h-auto min-h-0">
          
          {/* Editorial Subsystem Tab Selector */}
          <div className="flex flex-wrap gap-1.5 mb-5 bg-black border border-white/10 p-1 rounded-lg">
            {/* Companion Tab */}
            <button
              onClick={() => setActiveTab("companion")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "companion"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Companion</span>
            </button>

            {/* Terminal Tab */}
            <button
              onClick={() => setActiveTab("terminal")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "terminal"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <TerminalIcon className="w-3.5 h-3.5" />
              <span>Console</span>
            </button>

            {/* Agent Planner Tab */}
            <button
              onClick={() => setActiveTab("agent")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "agent"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Planner</span>
            </button>

            {/* Document Analyzer Tab */}
            <button
              onClick={() => setActiveTab("analyzer")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "analyzer"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Analyzer</span>
            </button>

            {/* Vision Tab */}
            <button
              onClick={() => setActiveTab("vision")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "vision"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Vision</span>
            </button>

            {/* Core Memory Banks Tab */}
            <button
              onClick={() => setActiveTab("memory")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "memory"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Memory</span>
            </button>

            {/* Operators Tab */}
            <button
              onClick={() => setActiveTab("operators")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "operators"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Operators</span>
            </button>

            {/* Security Tab */}
            <button
              onClick={() => setActiveTab("security")}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-xs font-mono uppercase tracking-widest transition-all cursor-pointer ${
                activeTab === "security"
                  ? "bg-white/5 border border-white/15 text-gold font-medium"
                  : "text-white/40 hover:text-white/80"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Security</span>
            </button>
          </div>

          {/* Subsystem Container */}
          <div className="flex-1 min-h-0 relative">
            {activeTab === "companion" && <CompanionCore onTaskChange={triggerMemorySync} />}
            {activeTab === "terminal" && <TerminalConsole />}
            {activeTab === "agent" && <AgentPlanner />}
            {activeTab === "analyzer" && <FileAnalyzer />}
            {activeTab === "vision" && <VisionPanel />}
            {activeTab === "memory" && <MemoryManager key={syncKey} />}
            {activeTab === "operators" && <OperatorHub />}
            {activeTab === "security" && <SecurityCore />}
          </div>
        </section>

      </main>

      {/* 3. PLATFORM STATUS FOOTER */}
      <footer className="bg-[#0E0E0E] border-t border-white/10 px-8 py-3.5 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] font-mono text-white/30 uppercase tracking-widest relative z-10">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-gold inline-block animate-pulse" />
            <span className="text-white/60 font-semibold tracking-wider">PROTOCOL ACTIVE</span>
          </span>
          <span>•</span>
          <span>AUTONOMY INDEX: 98.4%</span>
        </div>
        <div className="text-right">
          <span>CLASSIFICATION: SUB-ORBITAL AUTOMATION SYSTEM</span>
        </div>
      </footer>

    </div>
  );
}
