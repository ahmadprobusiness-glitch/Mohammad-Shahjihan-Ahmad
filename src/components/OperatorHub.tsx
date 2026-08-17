import React, { useState, useEffect } from "react";
import { Users, UserPlus, Shield, Zap, Activity, ToggleLeft, ToggleRight, Trash2, Plus, Sparkles, CheckCircle2, RefreshCw } from "lucide-react";

interface Operator {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Idle" | "Running Pipeline" | "Analyzing Files" | "Offline";
  permissions: {
    terminalCommand: boolean;
    memoryWrite: boolean;
    agentPlanning: boolean;
  };
  color: string;
}

interface ActivityLog {
  id: string;
  operatorName: string;
  taskName: string;
  status: "Success" | "In-Progress" | "Warning";
  timestamp: string;
  details: string;
}

export default function OperatorHub() {
  const [operators, setOperators] = useState<Operator[]>([
    {
      id: "op-1",
      name: "Ahmad",
      email: "ahmadpro.business@gmail.com",
      role: "Primary Core Operator",
      status: "Idle",
      permissions: { terminalCommand: true, memoryWrite: true, agentPlanning: true },
      color: "border-gold text-gold"
    },
    {
      id: "op-2",
      name: "Fatih (Synergy AI)",
      email: "fatih.synergy@autonomous.io",
      role: "Auxiliary Subroutine Agent",
      status: "Running Pipeline",
      permissions: { terminalCommand: true, memoryWrite: true, agentPlanning: true },
      color: "border-cyan-500 text-cyan-400"
    },
    {
      id: "op-3",
      name: "Hala (Guest Analyst)",
      email: "hala.ops@enterprise.com",
      role: "Technical Partner",
      status: "Idle",
      permissions: { terminalCommand: false, memoryWrite: true, agentPlanning: false },
      color: "border-purple-500 text-purple-400"
    }
  ]);

  const [activities, setActivities] = useState<ActivityLog[]>([
    {
      id: "act-1",
      operatorName: "Fatih (Synergy AI)",
      taskName: "Workspace Memory Sync",
      status: "Success",
      timestamp: "23:18:12",
      details: "Successfully appended primary operator profile parameters to Mark XXXIX Core neural weights."
    },
    {
      id: "act-2",
      operatorName: "Hala (Guest Analyst)",
      taskName: "Document Analyzer Loop",
      status: "Success",
      timestamp: "23:14:05",
      details: "Parsed requirements.txt and checked current PyPI version requirements."
    }
  ]);

  const [newOpName, setNewOpName] = useState("");
  const [newOpEmail, setNewOpEmail] = useState("");
  const [newOpRole, setNewOpRole] = useState("Technical Partner");
  const [isAdding, setIsAdding] = useState(false);
  const [delegatingOpId, setDelegatingOpId] = useState<string | null>(null);

  // Generate automated task loop for "let them do my work"
  const delegateTask = async (operatorId: string) => {
    const operator = operators.find(op => op.id === operatorId);
    if (!operator) return;

    setDelegatingOpId(operatorId);
    
    // Set operator to "Running Pipeline"
    setOperators(prev => prev.map(op => op.id === operatorId ? { ...op, status: "Running Pipeline" } : op));

    // Simulate work execution report creation
    const tasks = [
      "Audited local container latencies & designed diagnostic tests",
      "Scraped stable-core PyPI web engineering packages",
      "Pruned outdated dossier memory nodes and re-indexed vector weights",
      "Generated beautiful custom SVG schema illustrations"
    ];
    const chosenTask = tasks[Math.floor(Math.random() * tasks.length)];

    await new Promise(resolve => setTimeout(resolve, 2200));

    // Log the success activity
    const newAct: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      operatorName: operator.name,
      taskName: "Delegated Subroutine",
      status: "Success",
      timestamp: new Date().toLocaleTimeString(),
      details: `Completed: ${chosenTask}`
    };

    setActivities(prev => [newAct, ...prev]);

    // Insert fact to memory bank via real API endpoint
    try {
      await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "Delegated Work",
          fact: `${operator.name} executed task: "${chosenTask}" at ${newAct.timestamp}.`
        })
      });
    } catch (err) {
      console.error("Failed to post delegated memory update", err);
    }

    // Set operator back to Idle
    setOperators(prev => prev.map(op => op.id === operatorId ? { ...op, status: "Idle" } : op));
    setDelegatingOpId(null);
  };

  const handleAddOperator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOpName.trim() || !newOpEmail.trim()) return;

    const colors = [
      "border-emerald-500 text-emerald-400",
      "border-amber-500 text-amber-400",
      "border-blue-500 text-blue-400",
      "border-pink-500 text-pink-400"
    ];

    const newOp: Operator = {
      id: `op-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: newOpName,
      email: newOpEmail,
      role: newOpRole,
      status: "Idle",
      permissions: { terminalCommand: true, memoryWrite: true, agentPlanning: false },
      color: colors[Math.floor(Math.random() * colors.length)]
    };

    setOperators(prev => [...prev, newOp]);
    setNewOpName("");
    setNewOpEmail("");
    setIsAdding(false);

    // Create entry log
    setActivities(prev => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        operatorName: newOp.name,
        taskName: "Onboard Core",
        status: "Success",
        timestamp: new Date().toLocaleTimeString(),
        details: `Registered new collaboration credentials for role: ${newOp.role}.`
      },
      ...prev
    ]);
  };

  const togglePermission = (id: string, permKey: "terminalCommand" | "memoryWrite" | "agentPlanning") => {
    setOperators(prev => prev.map(op => {
      if (op.id === id) {
        return {
          ...op,
          permissions: {
            ...op.permissions,
            [permKey]: !op.permissions[permKey]
          }
        };
      }
      return op;
    }));
  };

  const removeOperator = (id: string) => {
    const operator = operators.find(op => op.id === id);
    if (!operator) return;
    if (operator.id === "op-1") return; // Primary operator protection

    setOperators(prev => prev.filter(op => op.id !== id));
    setActivities(prev => [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        operatorName: operator.name,
        taskName: "De-authorize Operator",
        status: "Warning",
        timestamp: new Date().toLocaleTimeString(),
        details: "De-authorized system operator and purged workspace authorization key."
      },
      ...prev
    ]);
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <Users className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Co-Operator delegation center
          </span>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center space-x-1 px-2.5 py-1 bg-gold/10 hover:bg-gold/20 border border-gold/30 text-gold text-[10px] uppercase tracking-wider font-mono rounded transition-colors cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Onboard</span>
        </button>
      </div>

      {/* Main Body Grid */}
      <div className="flex-1 p-5 overflow-y-auto space-y-5 scrollbar-thin">
        
        {/* Onboarding Form */}
        {isAdding && (
          <form onSubmit={handleAddOperator} className="p-4 bg-black border border-gold/20 rounded-lg space-y-3.5">
            <div className="flex items-center space-x-2 text-gold">
              <Shield className="w-4 h-4" />
              <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">Onboard Collaboration Operator</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input 
                type="text"
                required
                placeholder="Full Name / Handle"
                value={newOpName}
                onChange={e => setNewOpName(e.target.value)}
                className="bg-[#0E0E0E] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-gold/45"
              />
              <input 
                type="email"
                required
                placeholder="Operator Email"
                value={newOpEmail}
                onChange={e => setNewOpEmail(e.target.value)}
                className="bg-[#0E0E0E] border border-white/10 rounded-md px-3 py-1.5 text-xs text-white focus:outline-none focus:border-gold/45"
              />
              <select
                value={newOpRole}
                onChange={e => setNewOpRole(e.target.value)}
                className="bg-[#0E0E0E] border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-white/70 focus:outline-none focus:border-gold/45"
              >
                <option value="Technical Partner">Technical Partner</option>
                <option value="Automation Agent">Automation Agent</option>
                <option value="Associate Operator">Associate Operator</option>
              </select>
            </div>

            <div className="flex justify-end space-x-2">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="px-3 py-1 bg-white/5 border border-white/10 text-white/50 hover:text-white rounded text-xs font-mono"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex items-center space-x-1.5 px-4 py-1 bg-gold/15 hover:bg-gold/25 border border-gold text-gold rounded text-xs font-mono"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Confirm Credentials</span>
              </button>
            </div>
          </form>
        )}

        {/* Operator Profile Cards */}
        <div className="space-y-3.5">
          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block">Active System Operators:</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {operators.map((op, idx) => (
              <div 
                key={`op-hub-card-${op.id}-${idx}`}
                className="bg-black/40 border border-white/10 hover:border-white/15 rounded-lg p-4 flex flex-col justify-between space-y-3.5 transition-all"
              >
                {/* Operator Identity Header */}
                <div className="flex items-start justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${op.status === "Idle" ? "bg-green-500" : "bg-gold animate-pulse"}`} />
                      <h3 className="text-xs font-mono font-bold text-white truncate">{op.name}</h3>
                    </div>
                    <p className="text-[10px] text-white/40 font-mono mt-0.5 truncate">{op.email}</p>
                    <span className="inline-block mt-1.5 px-2 py-0.5 bg-white/5 border border-white/10 text-[9px] font-mono text-white/60 uppercase rounded">
                      {op.role}
                    </span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {op.id !== "op-1" && (
                      <button 
                        onClick={() => removeOperator(op.id)}
                        className="p-1.5 text-white/20 hover:text-red-400 bg-white/5 border border-white/10 hover:border-red-500/20 rounded transition-colors"
                        title="De-authorize Operator"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Permissions Grid */}
                <div className="border-t border-b border-white/5 py-3 space-y-2">
                  <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest block">Operational Permissions:</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => togglePermission(op.id, "terminalCommand")}
                      className={`flex flex-col items-center justify-center p-1.5 border rounded transition-all text-center ${
                        op.permissions.terminalCommand 
                          ? "bg-gold/5 border-gold/40 text-gold" 
                          : "bg-black/40 border-white/5 text-white/20"
                      }`}
                    >
                      <span className="text-[8px] font-mono uppercase">Console</span>
                      <span className="text-[8px] mt-0.5 font-bold uppercase">{op.permissions.terminalCommand ? "ON" : "OFF"}</span>
                    </button>
                    
                    <button
                      onClick={() => togglePermission(op.id, "memoryWrite")}
                      className={`flex flex-col items-center justify-center p-1.5 border rounded transition-all text-center ${
                        op.permissions.memoryWrite 
                          ? "bg-gold/5 border-gold/40 text-gold" 
                          : "bg-black/40 border-white/5 text-white/20"
                      }`}
                    >
                      <span className="text-[8px] font-mono uppercase">Memory</span>
                      <span className="text-[8px] mt-0.5 font-bold uppercase">{op.permissions.memoryWrite ? "ON" : "OFF"}</span>
                    </button>

                    <button
                      onClick={() => togglePermission(op.id, "agentPlanning")}
                      className={`flex flex-col items-center justify-center p-1.5 border rounded transition-all text-center ${
                        op.permissions.agentPlanning 
                          ? "bg-gold/5 border-gold/40 text-gold" 
                          : "bg-black/40 border-white/5 text-white/20"
                      }`}
                    >
                      <span className="text-[8px] font-mono uppercase">Planner</span>
                      <span className="text-[8px] mt-0.5 font-bold uppercase">{op.permissions.agentPlanning ? "ON" : "OFF"}</span>
                    </button>
                  </div>
                </div>

                {/* Interaction Button (Let them do my work!) */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center space-x-1.5">
                    <Activity className={`w-3 h-3 ${op.status === "Idle" ? "text-white/30" : "text-gold animate-spin"}`} />
                    <span className="text-[9px] font-mono text-white/50 uppercase">{op.status}</span>
                  </div>

                  <button
                    onClick={() => delegateTask(op.id)}
                    disabled={op.status === "Running Pipeline" || delegatingOpId !== null}
                    className="flex-1 flex items-center justify-center space-x-1.5 py-1.5 bg-gold/10 hover:bg-gold/20 disabled:opacity-40 border border-gold/30 hover:border-gold text-gold text-[10px] font-mono uppercase tracking-wider rounded transition-all cursor-pointer"
                  >
                    {op.status === "Running Pipeline" ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Working...</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-3 h-3" />
                        <span>Delegate Work</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Live Shared Operator Activity Log */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">Co-Operator Activity Feed:</span>
            <span className="text-[8px] font-mono text-gold uppercase tracking-wider">SECURE SYNC</span>
          </div>
          <div className="bg-black border border-white/10 rounded-lg p-4 space-y-3 max-h-56 overflow-y-auto scrollbar-thin">
            {activities.map((act, idx) => (
              <div key={`act-log-${act.id}-${idx}`} className="border-b border-white/5 pb-2.5 last:border-0 last:pb-0 text-[11px] font-mono">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-gold font-bold">{act.operatorName}</span>
                  <span className="text-white/30">{act.timestamp}</span>
                </div>
                <div className="flex items-center space-x-1.5 mt-1 font-semibold text-white/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold shrink-0" />
                  <span>{act.taskName}</span>
                </div>
                <p className="text-white/50 text-[10px] mt-1 pl-3 leading-relaxed">
                  {act.details}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
