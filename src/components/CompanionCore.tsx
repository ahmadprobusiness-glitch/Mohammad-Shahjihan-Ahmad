import React, { useState, useEffect } from "react";
import { 
  Heart, 
  Plus, 
  CheckSquare, 
  Square, 
  Trash2, 
  Clock, 
  Activity, 
  Droplet, 
  Calendar, 
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Smile,
  Frown,
  Coffee,
  Sparkles
} from "lucide-react";

interface CompanionTask {
  id: string;
  title: string;
  deadline: string;
  category: string;
  completed: boolean;
}

interface CompanionCoreProps {
  onTaskChange?: () => void;
}

export default function CompanionCore({ onTaskChange }: CompanionCoreProps) {
  // Task State
  const [tasks, setTasks] = useState<CompanionTask[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("YouTube");
  const [newDeadline, setNewDeadline] = useState("");
  const [filterCategory, setFilterCategory] = useState<"All" | "YouTube" | "Graphic Design" | "General">("All");
  
  // Wellness State
  const [waterCount, setWaterCount] = useState(3); // default 3/8 cups
  const [lastBreakTime, setLastBreakTime] = useState<Date>(new Date(Date.now() - 40 * 60 * 1000)); // 40 mins ago
  const [minutesSinceBreak, setMinutesSinceBreak] = useState(40);
  const [currentMood, setCurrentMood] = useState<"Productive" | "Tired" | "Bored" | "Anxious" | "Stressed">("Productive");
  
  // Feedback Messages
  const [wellnessNotification, setWellnessNotification] = useState<string | null>(null);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // Update minutes since break
  useEffect(() => {
    const interval = setInterval(() => {
      const diffMs = Date.now() - lastBreakTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      setMinutesSinceBreak(diffMins);
      
      // Proactive trigger if more than 50 minutes since last break
      if (diffMins >= 50 && diffMins % 10 === 0) {
        setWellnessNotification("🚨 SYSTEM ADVISORY: Operator Ahmad has been active for over 50 minutes. Initiating Screen-Break recommendation.");
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [lastBreakTime]);

  const fetchTasks = async () => {
    try {
      const response = await fetch("/api/tasks");
      const data = await response.json();
      if (Array.isArray(data)) {
        setTasks(data);
      }
    } catch (e) {
      console.error("Failed to fetch companion tasks", e);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          deadline: newDeadline || new Date().toISOString().split("T")[0]
        })
      });
      const data = await response.json();
      if (data && !data.error) {
        setTasks(prev => [data, ...prev]);
        setNewTitle("");
        setNewDeadline("");
        if (onTaskChange) onTaskChange();
      }
    } catch (e) {
      console.error("Failed to add task", e);
    }
  };

  const handleToggleTask = async (id: string, currentCompleted: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !currentCompleted })
      });
      const data = await response.json();
      if (data && !data.error) {
        setTasks(prev => prev.map(t => t.id === id ? data : t));
        if (onTaskChange) onTaskChange();
      }
    } catch (e) {
      console.error("Failed to toggle task", e);
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        setTasks(prev => prev.filter(t => t.id !== id));
        if (onTaskChange) onTaskChange();
      }
    } catch (e) {
      console.error("Failed to delete task", e);
    }
  };

  // Log water intake
  const handleAddWater = () => {
    if (waterCount < 8) {
      setWaterCount(prev => prev + 1);
      setWellnessNotification("💧 HYDRATION SECURED: 1 Cup of water logged. Great job keeping hydrated!");
      setTimeout(() => setWellnessNotification(null), 5000);
    }
  };

  // Reset break timer
  const handleResetBreak = () => {
    setLastBreakTime(new Date());
    setMinutesSinceBreak(0);
    setWellnessNotification("🌸 WELLNESS LOCK: Screen-Break completed. Brain refresh sequence registered.");
    setTimeout(() => setWellnessNotification(null), 5000);
  };

  // Proactively simulate mood check response in Chat
  const triggerProactiveMoodCheck = () => {
    setWellnessNotification("🤖 CORE EVENT: Simulated low-energy operator reply. Voice loop prompt will now suggest taking a rest or discussing something lighthearted.");
    setTimeout(() => setWellnessNotification(null), 6000);
  };

  // Filtered tasks list
  const filteredTasks = tasks.filter(t => filterCategory === "All" || t.category === filterCategory);

  // Health and local clock metrics
  const isPastMidnight = () => {
    const hours = new Date().getHours();
    return hours >= 23 || hours <= 4;
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl relative min-h-[500px]">
      
      {/* Accent Corner Brackets */}
      <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-gold/40 pointer-events-none" />
      <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-gold/40 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-gold/40 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-gold/40 pointer-events-none" />

      {/* Main Grid: Left Wellness Side, Right Task Side */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-white/10 overflow-y-auto">
        
        {/* Left Panel: Wellness Guardian & Mood Sense */}
        <div className="md:col-span-5 p-5 flex flex-col space-y-5 bg-[#0A0A0A]/60">
          <div>
            <h3 className="font-serif italic text-base text-gold flex items-center space-x-2">
              <Heart className="w-4 h-4 text-red-500 animate-pulse mr-1" />
              <span>Wellness Guardian</span>
            </h3>
            <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">
              Real-Time Operator Physical Health Monitor
            </p>
          </div>

          {/* Quick Notification Area */}
          {wellnessNotification && (
            <div className="p-3 bg-gold/10 border border-gold/25 rounded-md font-mono text-[10px] text-gold animate-pulse leading-relaxed">
              {wellnessNotification}
            </div>
          )}

          {/* Screen Break Tracker Card */}
          <div className="bg-black/40 border border-white/5 p-3.5 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase text-white/50 tracking-wider">Break Timer</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${minutesSinceBreak >= 45 ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-green-500/10 text-green-400 border border-green-500/20"}`}>
                {minutesSinceBreak >= 45 ? "EXCEEDED" : "STABLE"}
              </span>
            </div>
            
            <div className="text-2xl font-serif italic text-white flex items-baseline space-x-1.5 py-1">
              <span>{minutesSinceBreak}</span>
              <span className="text-xs text-white/40 not-italic">minutes active</span>
            </div>
            
            <p className="text-[10px] text-white/50 leading-relaxed mt-1.5">
              Ideal work session limit is 45 minutes. Take a visual break to reduce eye fatigue.
            </p>
            
            <button
              onClick={handleResetBreak}
              className="w-full mt-3 flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-gold/30 text-white/80 hover:text-white transition px-3 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5 text-gold" />
              <span>Register 5-Min Break</span>
            </button>
          </div>

          {/* Water Intake Tracker Card */}
          <div className="bg-black/40 border border-white/5 p-3.5 rounded-lg">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-mono uppercase text-white/50 tracking-wider">Hydration Monitor</span>
              <span className="text-[10px] font-mono text-gold">{waterCount} / 8 Cups</span>
            </div>
            
            {/* Visual Cups representation */}
            <div className="flex justify-between items-center space-x-1 py-1">
              {[...Array(8)].map((_, idx) => (
                <div 
                  key={`water-cup-${idx}`} 
                  className={`flex-1 h-5 rounded-sm border transition-all ${
                    idx < waterCount 
                      ? "bg-blue-500/30 border-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]" 
                      : "bg-white/5 border-white/10"
                  }`} 
                />
              ))}
            </div>

            <button
              onClick={handleAddWater}
              disabled={waterCount >= 8}
              className={`w-full mt-3 flex items-center justify-center space-x-2 border transition px-3 py-1.5 rounded text-[10px] font-mono uppercase tracking-wider cursor-pointer ${
                waterCount >= 8 
                  ? "bg-green-500/10 border-green-500/20 text-green-400" 
                  : "bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/20 hover:border-blue-400 text-blue-300 hover:text-white"
              }`}
            >
              <Droplet className={`w-3.5 h-3.5 ${waterCount < 8 ? "animate-bounce" : ""}`} />
              <span>{waterCount >= 8 ? "Daily Goal Achieved!" : "Log 1 Cup Water (250ml)"}</span>
            </button>
          </div>

          {/* Operator Sleep Recommendation */}
          <div className="bg-black/40 border border-white/5 p-3.5 rounded-lg">
            <span className="text-[10px] font-mono uppercase text-white/50 tracking-wider block mb-1">Circadian Wellness</span>
            {isPastMidnight() ? (
              <div className="text-[10px] text-amber-300 leading-relaxed font-mono">
                🌙 ADVISORY: Operator Ahmad, current system time is past midnight. Late-night design/editing triggers increased cognitive burden. Consider logging off.
              </div>
            ) : (
              <div className="text-[10px] text-white/60 leading-relaxed font-mono">
                ☀️ SYSTEM: Work hours are within peak operational parameters. Plan sleep and rest adequately for continuous stable performance.
              </div>
            )}
          </div>

          {/* Interactive Mood Sensor Testing */}
          <div className="bg-black/40 border border-white/5 p-3.5 rounded-lg">
            <span className="text-[10px] font-mono uppercase text-white/50 tracking-wider block mb-2">Simulate Operator Mood</span>
            <div className="grid grid-cols-5 gap-1">
              {(["Productive", "Tired", "Bored", "Anxious", "Stressed"] as const).map((m) => (
                <button
                  key={`mood-opt-${m}`}
                  onClick={() => {
                    setCurrentMood(m);
                    if (m === "Bored" || m === "Tired") {
                      triggerProactiveMoodCheck();
                    }
                  }}
                  className={`p-1.5 rounded text-[9px] font-mono transition-all text-center cursor-pointer ${
                    currentMood === m 
                      ? "bg-gold/15 text-gold border border-gold/30" 
                      : "bg-white/5 text-white/40 border border-transparent hover:text-white/80 hover:bg-white/10"
                  }`}
                  title={`Simulate ${m} Mood`}
                >
                  {m === "Productive" && "⚡"}
                  {m === "Tired" && "🥱"}
                  {m === "Bored" && "😐"}
                  {m === "Anxious" && "😰"}
                  {m === "Stressed" && "🤯"}
                  <span className="block text-[8px] mt-0.5 uppercase">{m}</span>
                </button>
              ))}
            </div>
            
            <p className="text-[9px] text-white/30 leading-relaxed mt-2.5 font-mono">
              *NOTE: When "Bored" or "Tired" is selected, the AI triggers empathy routines to keep Ahmad active or prompt rest.
            </p>
          </div>

          {/* Medical disclaimer boundary block */}
          <div className="text-[9px] text-white/30 border-t border-white/5 pt-2 font-mono">
            ⚠️ GENERAL WELLNESS COMPANION: System recommendations are strictly non-medical nudges for fatigue mitigation and focus maintenance. Consult a licensed practitioner for diagnosis.
          </div>
        </div>

        {/* Right Panel: Task Assistant / Deadline Tracker */}
        <div className="md:col-span-7 p-5 flex flex-col space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/5 pb-3">
            <div>
              <h3 className="font-serif italic text-base text-gold flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gold mr-1" />
                <span>Task Assistant & Deadlines</span>
              </h3>
              <p className="text-[10px] font-mono text-white/40 uppercase tracking-widest mt-1">
                YouTube & Graphic Design Deliverables
              </p>
            </div>
            
            {/* Category Filters */}
            <div className="flex space-x-1">
              {(["All", "YouTube", "Graphic Design", "General"] as const).map((cat) => (
                <button
                  key={`filter-cat-${cat}`}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-2 py-1 rounded text-[8px] font-mono tracking-wider transition-all uppercase cursor-pointer ${
                    filterCategory === cat 
                      ? "bg-white/10 text-gold border border-white/15" 
                      : "text-white/40 hover:text-white/80 hover:bg-white/5"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Add Task Form */}
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-black/40 border border-white/5 p-3 rounded-lg">
            <div className="sm:col-span-6">
              <input
                type="text"
                placeholder="New companion task..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full bg-[#111] border border-white/10 text-white placeholder-white/30 font-mono text-[11px] rounded px-2.5 py-1.5 focus:outline-none focus:border-gold/45"
              />
            </div>
            <div className="sm:col-span-3">
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[#111] border border-white/10 text-white font-mono text-[11px] rounded px-2 py-1.5 focus:outline-none cursor-pointer"
              >
                <option value="YouTube">YouTube</option>
                <option value="Graphic Design">Graphic Design</option>
                <option value="General">General</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                className="w-full h-full flex items-center justify-center space-x-1.5 bg-gold hover:bg-gold/90 text-black font-semibold font-mono text-[10px] rounded py-1.5 uppercase tracking-wider cursor-pointer transition-all"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Add</span>
              </button>
            </div>
          </form>

          {/* Task List Render */}
          <div className="flex-1 min-h-[220px] max-h-[340px] overflow-y-auto space-y-2 pr-1.5 scrollbar-thin">
            {filteredTasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-black/20 rounded-lg border border-dashed border-white/5">
                <CheckCircle className="w-8 h-8 text-white/10 mb-2" />
                <p className="text-[11px] font-mono text-white/40 uppercase tracking-widest">
                  No active tasks found in database
                </p>
                <p className="text-[10px] text-white/30 mt-1 max-w-xs">
                  Ask the Companion AI to schedule deadlines, or log a task directly using the input form above.
                </p>
              </div>
            ) : (
              filteredTasks.map((t, idx) => (
                <div 
                  key={`task-item-${t.id}-${idx}`} 
                  className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-150 ${
                    t.completed 
                      ? "bg-[#0B0B0B] border-white/5 opacity-50" 
                      : "bg-[#141414]/90 border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start space-x-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleToggleTask(t.id, t.completed)}
                      className="mt-0.5 text-white/60 hover:text-gold cursor-pointer transition-colors shrink-0"
                    >
                      {t.completed ? (
                        <CheckSquare className="w-4 h-4 text-gold" />
                      ) : (
                        <Square className="w-4 h-4 text-white/20 hover:border-gold" />
                      )}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`text-[11px] font-mono leading-tight ${t.completed ? "line-through text-white/30" : "text-white/80"}`}>
                        {t.title}
                      </p>
                      
                      <div className="flex items-center space-x-2.5 mt-1.5">
                        <span className={`text-[8px] font-mono font-medium px-1.5 py-0.5 rounded uppercase ${
                          t.category === "YouTube" 
                            ? "bg-red-500/10 text-red-400 border border-red-500/15" 
                            : t.category === "Graphic Design"
                            ? "bg-teal-500/10 text-teal-300 border border-teal-500/15"
                            : "bg-white/5 text-white/50 border border-white/10"
                        }`}>
                          {t.category}
                        </span>
                        
                        <span className="text-[9px] font-mono text-white/30 flex items-center space-x-1">
                          <Clock className="w-2.5 h-2.5 mr-0.5" />
                          <span>Deadline: {t.deadline}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTask(t.id)}
                    className="p-1.5 text-white/30 hover:text-red-400 cursor-pointer rounded transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Quick-Stats Footer */}
          <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg border border-white/5 text-[10px] font-mono">
            <span className="text-white/40">DATABASE SNAPSHOT</span>
            <div className="flex space-x-4 text-white/60">
              <span>ACTIVE: {tasks.filter(t => !t.completed).length}</span>
              <span>•</span>
              <span>COMPLETED: {tasks.filter(t => t.completed).length}</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
