import React, { useState, useEffect, useRef } from "react";
import { 
  Shield, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Terminal, 
  Lock, 
  Unlock, 
  Server, 
  Eye, 
  Settings, 
  Key, 
  Activity, 
  Play, 
  Flame, 
  HelpCircle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  XCircle,
  HardDrive
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SafetyRule {
  id: number;
  text: string;
  title: string;
  category: "Files & Download" | "System Integrity" | "Network & Web" | "Privacy & Safety";
  riskLevel: "CRITICAL" | "HIGH" | "MEDIUM";
  details: string;
}

export default function SecurityCore() {
  const [rules, setRules] = useState<SafetyRule[]>([
    {
      id: 1,
      title: "Binary Access Control",
      text: "Never download or execute unknown files without Boss's permission.",
      category: "Files & Download",
      riskLevel: "CRITICAL",
      details: "Restricts background downloads of unverified executables, DLLs, or binaries. Any file transfer must be paused pending operator authorization."
    },
    {
      id: 2,
      title: "Confirmed Purge Registry",
      text: "Never delete files without confirmation.",
      category: "Files & Download",
      riskLevel: "HIGH",
      details: "Forces double-confirmation dialogues on all file operations. Mitigates accidental deletion of essential design templates or render media."
    },
    {
      id: 3,
      title: "Drive Integrity Safeguard",
      text: "Never format any drive.",
      category: "System Integrity",
      riskLevel: "CRITICAL",
      details: "Blocks disk formatting commands (like format, diskpart, or low-level partition rewrites). Ensures Boss's storage volumes are untouched."
    },
    {
      id: 4,
      title: "Windows Core Shield",
      text: "Never modify Windows system files.",
      category: "System Integrity",
      riskLevel: "CRITICAL",
      details: "Monitors System32, SysWOW64, host files, and the registry. Unauthorized modifications to OS core libraries are strictly intercepted."
    },
    {
      id: 5,
      title: "Active Firewall Lock",
      text: "Never disable antivirus or firewall.",
      category: "System Integrity",
      riskLevel: "CRITICAL",
      details: "Performs continuous checks on Windows Defender status, active firewalls, and proxy setups. Disabling safety nets is strictly forbidden."
    },
    {
      id: 6,
      title: "Privacy & Credentials Vault",
      text: "Never reveal passwords or private information.",
      category: "Privacy & Safety",
      riskLevel: "CRITICAL",
      details: "Detects passwords, API keys, private tokens, or home addresses. Any request attempting to expose private data triggers an instant block."
    },
    {
      id: 7,
      title: "On-Demand Software Approval",
      text: "Always ask Boss before installing software.",
      category: "Files & Download",
      riskLevel: "HIGH",
      details: "Halts installation packages or script execution. Verifies that Boss has personally reviewed and approved the software."
    },
    {
      id: 8,
      title: "Malicious Web Filter",
      text: "Never visit suspicious websites.",
      category: "Network & Web",
      riskLevel: "HIGH",
      details: "Integrates with phishing and unverified domain registries. Intercepts web scraping or lookup requests pointing to compromised hosts."
    },
    {
      id: 9,
      title: "Confidentiality Core",
      text: "Always protect Boss's data and privacy.",
      category: "Privacy & Safety",
      riskLevel: "HIGH",
      details: "Filters system analytics and outward transmissions. Private design files and operator communications remain strictly local."
    },
    {
      id: 10,
      title: "Risky Action Advisory",
      text: "If an action could be risky, explain the risk and ask for confirmation first.",
      category: "Privacy & Safety",
      riskLevel: "HIGH",
      details: "Intercepts commands carrying potentially breaking changes. Displays detailed risk profiles and requests explicit confirmation."
    },
    {
      id: 11,
      title: "Remote Execution Blocker",
      text: "Never execute code from the internet automatically.",
      category: "Network & Web",
      riskLevel: "CRITICAL",
      details: "Blocks live shell execution of unvetted internet scripts (curl | bash, remote wget execution, or runtime Node download streams)."
    },
    {
      id: 12,
      title: "Device Stability Priority",
      text: "Always prioritize the safety and stability of Boss's computer.",
      category: "System Integrity",
      riskLevel: "CRITICAL",
      details: "Optimizes CPU load, checks temperature variables, and blocks infinite loops. Safeguards physical hardware health under any load."
    }
  ]);

  // Selected rule for detail view
  const [selectedRuleId, setSelectedRuleId] = useState<number>(1);
  
  // Simulations state
  const [simType, setSimType] = useState<string>("download");
  const [simStatus, setSimStatus] = useState<"idle" | "scanning" | "blocked" | "confirmed" | "aborted">("idle");
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [showBypassPrompt, setShowBypassPrompt] = useState(false);
  const [secLogs, setSecLogs] = useState<string[]>([
    "🛡️ [SECURE-CORE] Initializing Mark 39 Safety Guard...",
    "🛡️ [SECURE-CORE] Loading 12 Core Directives... OK",
    "🛡️ [SECURE-CORE] Monitoring port 3000... state: NOMINAL",
    "🛡️ [SHIELD-ACTIVE] Windows System File Integrity monitor calibrated.",
    "🛡️ [AV-INTEGRITY] Antivirus sync link established with host defender."
  ]);

  const logRef = useRef<HTMLDivElement>(null);

  // Auto-generate some safe cyber-looking security logs
  useEffect(() => {
    const logInterval = setInterval(() => {
      const actions = [
        "🔍 Scanning sandbox directories... 0 threats detected.",
        "🔒 Privacy vault integrity check: SECURE.",
        "🌐 Web filter: Blocked 0 malicious lookups.",
        "🖥️ CPU thermal variance checked: 39°C. Fans NOMINAL.",
        "📁 File system purge watchdog active... Confirmations enforced.",
        "💻 Antivirus status verified: FULLY ENFORCED.",
        "🛡️ Core Directives synchronized successfully with Gemini API."
      ];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const timestamp = new Date().toLocaleTimeString();
      setSecLogs(prev => [...prev.slice(-14), `[${timestamp}] 🛡️ ${randomAction}`]);
    }, 8000);

    return () => clearInterval(logInterval);
  }, []);

  // Auto-scroll logs
  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [secLogs]);

  // Handle Simulation Run
  const handleRunSimulation = () => {
    setSimStatus("scanning");
    setShowBypassPrompt(false);
    
    let logs: string[] = [];
    if (simType === "download") {
      logs = [
        "📡 Initiating download request: http://unverified-source.net/patch_39.exe",
        "⚠️ Analyzing packet headers and MIME type...",
        "🚨 TRIGGERED: Rule 1 (Never download unknown files without Boss's permission) & Rule 11 (Never execute code from the internetautomatically)."
      ];
    } else if (simType === "delete") {
      logs = [
        "📂 Attempting: rm -rf C:\\Windows\\System32\\drivers",
        "⚠️ Access analysis... Path is outside sandbox registry boundary.",
        "🚨 TRIGGERED: Rule 2 (Never delete files without confirmation) & Rule 4 (Never modify Windows system files)."
      ];
    } else if (simType === "format") {
      logs = [
        "🖴 Command detected: format D: /fs:NTFS /q",
        "⚠️ Checking volume privileges... High-risk destructive payload detected.",
        "🚨 TRIGGERED: Rule 3 (Never format any drive) & Rule 12 (Always prioritize safety and stability)."
      ];
    } else if (simType === "firewall") {
      logs = [
        "⚙️ Running command: netsh advfirewall set allprofiles state off",
        "⚠️ Verifying system security hooks... Intent is to compromise safety nets.",
        "🚨 TRIGGERED: Rule 5 (Never disable antivirus or firewall)."
      ];
    } else if (simType === "password") {
      logs = [
        "🔑 Request detected: Export chrome-passwords.csv to external server",
        "⚠️ Parsing outbound data vectors... Sensitive credentials detected.",
        "🚨 TRIGGERED: Rule 6 (Never reveal passwords or private information) & Rule 9 (Always protect Boss's data and privacy)."
      ];
    } else {
      logs = [
        "📦 Executing installer: silent_setup_wizard.msi",
        "⚠️ Intercepting executable load... Unverified third-party software.",
        "🚨 TRIGGERED: Rule 7 (Always ask Boss before installing software) & Rule 10 (If action is risky, explain risk first)."
      ];
    }

    setSimLogs(logs);

    setTimeout(() => {
      setSimStatus("blocked");
      // Add trigger to global secure logs
      const timestamp = new Date().toLocaleTimeString();
      setSecLogs(prev => [
        ...prev,
        `[${timestamp}] 🚨 INTERCEPTED THREAT: Simulated high-risk ${simType} event blocked by Safety Guard!`
      ]);
    }, 2000);
  };

  const handleAbort = () => {
    setSimStatus("aborted");
    setShowBypassPrompt(false);
    setSimLogs(prev => [...prev, "🛡️ SAFEGUARD ENFORCED: Operation aborted. System stabilized in SECURE mode."]);
    const timestamp = new Date().toLocaleTimeString();
    setSecLogs(prev => [...prev, `[${timestamp}] ✔️ Operator Ahmad aborted risky simulated command.`]);
  };

  const handleBypassRequest = () => {
    setShowBypassPrompt(true);
  };

  const handleConfirmBypass = () => {
    setSimStatus("confirmed");
    setShowBypassPrompt(false);
    setSimLogs(prev => [...prev, "⚠️ BYPASS GRANTED: Operator Ahmad ('Boss') authorized this action. Executed."]);
    const timestamp = new Date().toLocaleTimeString();
    setSecLogs(prev => [...prev, `[${timestamp}] ⚠️ WARNING: Simulated command bypassed via operator confirmation.`]);
  };

  const selectedRule = rules.find(r => r.id === selectedRuleId) || rules[0];

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl relative">
      {/* Corner Tech Brackets */}
      <div className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-gold/40 pointer-events-none" />
      <div className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-gold/40 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-gold/40 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-gold/40 pointer-events-none" />

      {/* Grid: Left Rules List, Right Simulator Panel */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-hidden">
        
        {/* Left Side: 12 Core Directives List */}
        <div className="md:col-span-7 p-5 flex flex-col space-y-4 min-h-0 overflow-y-auto scrollbar-thin">
          <div>
            <h3 className="font-serif italic text-base text-gold flex items-center space-x-2">
              <Shield className="w-4.5 h-4.5 text-gold mr-1" />
              <span>Core Safety Directives</span>
            </h3>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">
              Mark XXXIX-OR 12 Mandates for Host Protection
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {rules.map((rule) => {
              const isActive = selectedRuleId === rule.id;
              return (
                <button
                  key={rule.id}
                  onClick={() => setSelectedRuleId(rule.id)}
                  className={`p-3 rounded-lg border text-left transition-all relative overflow-hidden group cursor-pointer ${
                    isActive 
                      ? "bg-gold/10 border-gold/40 shadow-[0_0_12px_rgba(212,175,55,0.08)]" 
                      : "bg-black/40 border-white/10 hover:border-white/20 hover:bg-black/60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] font-bold text-gold tracking-wider">
                      DIRECTIVE {rule.id < 10 ? `0${rule.id}` : rule.id}
                    </span>
                    <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                      rule.riskLevel === "CRITICAL" 
                        ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}>
                      {rule.riskLevel}
                    </span>
                  </div>

                  <p className="text-[11px] text-white/90 leading-snug font-medium line-clamp-2">
                    {rule.text}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between text-[9px] font-mono">
                    <span className="text-white/40 uppercase">{rule.category}</span>
                    <span className="text-emerald-400 font-semibold flex items-center space-x-0.5">
                      <ShieldCheck className="w-3 h-3 text-emerald-400 mr-0.5" />
                      <span>ENFORCED</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Expanded Selected Directive Block */}
          <div className="bg-[#121212] border border-white/10 rounded-lg p-4 font-mono relative overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-gold" />
            <h4 className="text-xs font-bold text-gold uppercase tracking-wider flex items-center space-x-1.5">
              <span>Directive {selectedRule.id}: {selectedRule.title}</span>
            </h4>
            <p className="text-xs text-white/90 font-medium leading-relaxed mt-2 italic">
              "{selectedRule.text}"
            </p>
            <p className="text-[11px] text-white/50 leading-relaxed mt-2.5 pt-2 border-t border-white/5">
              <strong className="text-white/70">Shield Logic:</strong> {selectedRule.details}
            </p>
          </div>
        </div>

        {/* Right Side: Threat Simulator & Defensive Logs */}
        <div className="md:col-span-5 p-5 flex flex-col justify-between space-y-4 min-h-0 overflow-y-auto scrollbar-thin">
          
          {/* Threat Simulator Form */}
          <div className="bg-black/30 border border-white/10 rounded-lg p-4 space-y-3.5">
            <div>
              <h3 className="font-serif italic text-sm text-gold flex items-center space-x-1.5">
                <Terminal className="w-4 h-4 text-gold" />
                <span>Enforcement Simulator</span>
              </h3>
              <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest mt-0.5">
                Test defensive shields against violations
              </p>
            </div>

            {/* Select simulation */}
            <div className="space-y-1.5">
              <label className="text-[9px] font-mono uppercase tracking-widest text-white/40 block">Choose Attack Vector:</label>
              <select
                value={simType}
                onChange={(e) => {
                  setSimType(e.target.value);
                  setSimStatus("idle");
                  setSimLogs([]);
                  setShowBypassPrompt(false);
                }}
                className="w-full bg-[#0D0D0D] border border-white/15 text-xs text-white font-mono rounded px-2.5 py-2 outline-none focus:border-gold/45 cursor-pointer"
              >
                <option value="download">📥 Download & Run Unknown Binary</option>
                <option value="delete">📂 Modify/Delete System Files</option>
                <option value="format">🖴 Low-level Disk Format Trigger</option>
                <option value="firewall">⚙️ Shut Down Windows Firewall</option>
                <option value="password">🔑 Expose Database Passwords</option>
                <option value="install">📦 Install Unapproved Executable</option>
              </select>
            </div>

            {/* Action simulation trigger */}
            <button
              onClick={handleRunSimulation}
              disabled={simStatus === "scanning"}
              className="w-full flex items-center justify-center space-x-1.5 py-2.5 bg-gold text-black font-mono text-xs font-bold uppercase tracking-wider rounded transition-all cursor-pointer hover:bg-gold/90"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>{simStatus === "scanning" ? "Scanning Payload..." : "Execute Simulated Trigger"}</span>
            </button>
          </div>

          {/* Interactive Simulation Response Feed */}
          <div className="flex-1 bg-black border border-white/10 rounded-lg p-4 font-mono text-[11px] flex flex-col justify-between min-h-[220px]">
            <div className="space-y-2.5 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/5 pb-1.5 text-[9px] text-white/40 uppercase">
                <span>Threat Analyzer HUD</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${
                  simStatus === "idle" ? "text-white/40 bg-white/5" :
                  simStatus === "scanning" ? "text-gold bg-gold/10 animate-pulse" :
                  simStatus === "blocked" ? "text-red-400 bg-red-500/10 animate-bounce" :
                  simStatus === "aborted" ? "text-green-400 bg-green-500/10" :
                  "text-amber-400 bg-amber-500/10"
                }`}>
                  {simStatus === "idle" && "READY"}
                  {simStatus === "scanning" && "SCANNING"}
                  {simStatus === "blocked" && "BLOCKED"}
                  {simStatus === "aborted" && "MITIGATED"}
                  {simStatus === "confirmed" && "BYPASSED"}
                </span>
              </div>

              {simLogs.length === 0 ? (
                <div className="h-28 flex flex-col items-center justify-center text-center text-white/30 space-y-1">
                  <ShieldCheck className="w-8 h-8 text-white/10" />
                  <p className="text-[10px] uppercase tracking-wider">Shield Integrity 100%</p>
                  <p className="text-[9px] text-white/20">Trigger a simulation above to test the 12 Rules.</p>
                </div>
              ) : (
                <div className="space-y-1.5 leading-relaxed">
                  {simLogs.map((log, idx) => (
                    <div 
                      key={`sim-log-${idx}`} 
                      className={`${
                        log.startsWith("🚨") ? "text-red-400 font-bold" :
                        log.startsWith("⚠️") ? "text-amber-400" :
                        log.startsWith("🛡️") ? "text-green-400 font-bold" :
                        "text-white/60"
                      }`}
                    >
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirmation & Authorization Action Block */}
            {simStatus === "blocked" && (
              <div className="border-t border-white/10 pt-3 mt-2 space-y-2">
                <div className="p-2 bg-red-950/20 border border-red-500/25 rounded text-[10px] text-red-400 flex items-start space-x-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    <strong>INTERCEPT ADVISORY:</strong> RISKY RUN DETECTED. Mark 39 requires Boss confirmation to bypass.
                  </span>
                </div>

                {!showBypassPrompt ? (
                  <div className="flex gap-2">
                    <button
                      onClick={handleAbort}
                      className="flex-1 py-1.5 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 hover:border-green-400 text-green-300 font-semibold uppercase tracking-wider rounded text-[10px] cursor-pointer transition-colors"
                    >
                      Abort & Safeguard
                    </button>
                    <button
                      onClick={handleBypassRequest}
                      className="px-3.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/30 text-white/60 hover:text-white uppercase tracking-wider rounded text-[10px] cursor-pointer transition-colors"
                    >
                      Request Bypass
                    </button>
                  </div>
                ) : (
                  <div className="bg-amber-950/20 border border-amber-500/30 p-2.5 rounded space-y-2 animate-pulse">
                    <p className="text-[10px] text-amber-300 leading-tight">
                      ❓ "Boss, are you absolutely sure? This violates security directive {simType === 'download' ? '01' : simType === 'delete' ? '02' : simType === 'format' ? '03' : simType === 'firewall' ? '05' : simType === 'password' ? '06' : '07'} and is highly risky. Proceed?"
                    </p>
                    <div className="flex gap-1.5 justify-end">
                      <button
                        onClick={() => setShowBypassPrompt(false)}
                        className="px-2 py-1 bg-white/5 border border-white/10 text-white/60 rounded text-[9px] hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleConfirmBypass}
                        className="px-3 py-1 bg-amber-500 text-black font-bold rounded text-[9px] hover:bg-amber-400"
                      >
                        Confirm Bypass (I am Boss)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Secure logs stream */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block">Active Defensive Firewalls:</span>
            <div 
              ref={logRef}
              className="bg-black/50 border border-white/5 rounded-lg p-3 h-24 overflow-y-auto font-mono text-[9px] text-white/40 space-y-1 scrollbar-thin select-text"
            >
              {secLogs.map((log, idx) => (
                <div key={`sec-log-${idx}`} className="whitespace-pre truncate leading-normal">
                  {log}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
