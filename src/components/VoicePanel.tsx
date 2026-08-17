import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX, Sparkles, MessageSquare, Compass, Info, AlertCircle, ExternalLink } from "lucide-react";
import { ChatMessage } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface VoicePanelProps {
  onMemoryTrigger?: () => void;
}

export default function VoicePanel({ onMemoryTrigger }: VoicePanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      role: "assistant",
      text: "System check completed. All core routines active. Welcome back, Operator Ahmad. How may I assist you today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [voiceLang, setVoiceLang] = useState("en-US");
  const [isLoading, setIsLoading] = useState(false);
  const [recordingTimer, setRecordingTimer] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isSimulatingRef = useRef(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Handle Recording Timer
  useEffect(() => {
    if (isRecording) {
      setRecordingTimer(0);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      setRecordingTimer(0);
    }
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
    };
  }, [isRecording]);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = voiceLang;

      rec.onstart = () => {
        setIsRecording(true);
        setMicError(null);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript, true);
        }
      };

      rec.onerror = (err: any) => {
        console.warn("Speech recognition offline or blocked:", err.error || err);
        setMicError(err.error || "blocked");
        // Fallback gracefully to voice simulation
        simulateVoicePrompt();
      };

      rec.onend = () => {
        if (!isSimulatingRef.current) {
          setIsRecording(false);
        }
      };

      recognitionRef.current = rec;
    } else {
      setIsSpeechSupported(false);
    }
  }, []);

  // Update speech recognition language dynamically when language changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = voiceLang;
    }
  }, [voiceLang]);

  const toggleSpeech = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          isSimulatingRef.current = false;
          setIsRecording(false);
        }
      } else {
        isSimulatingRef.current = false;
        setIsRecording(false);
      }
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          simulateVoicePrompt();
        }
      } else {
        simulateVoicePrompt();
      }
    }
  };

  const simulateVoicePrompt = () => {
    isSimulatingRef.current = true;
    setIsRecording(true);
    const mockPrompts = [
      "Mark 39, Roman Urdu mein bat karo. Aaj ka kya setup hai?",
      "Can you give me a status update on my YouTube and Graphic Design deadlines?",
      "I have been editing for hours. Can you suggest a physical wellness check-in?",
      "Suno Mark, I feel a bit tired and bored today. Let's chat.",
      "Show me my current task list and let me know which ones are pending.",
      "Water check! Have I logged enough water today?"
    ];
    const chosenPrompt = mockPrompts[Math.floor(Math.random() * mockPrompts.length)];
    
    setTimeout(() => {
      isSimulatingRef.current = false;
      setIsRecording(false);
      handleSendMessage(chosenPrompt, true);
    }, 4000);
  };

  // Speaks aloud using speech synthesis
  const speakText = (text: string) => {
    if (isMuted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel(); // Stop any current speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    
    // Find a good voice matching the selected language if possible
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = voiceLang.split("-")[0];
    const matchingVoice = voices.find(v => v.lang.startsWith(langPrefix));
    
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    } else {
      const fallbackVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Samantha"));
      if (fallbackVoice) utterance.voice = fallbackVoice;
    }
    utterance.rate = 1.05;
    utterance.pitch = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend: string, wasVoice = false) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      role: "user",
      text: textToSend,
      timestamp: new Date(),
      isVoice: wasVoice
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Map history to server compatible list
      const apiHistory = messages.slice(-8).map(m => ({
        role: m.role,
        text: m.text
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: apiHistory,
          useWebSearch: useSearch
        })
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMsg: ChatMessage = {
        id: `msg-assistant-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        role: "assistant",
        text: data.reply || "I didn't receive a valid reply.",
        timestamp: new Date(),
        sources: data.sources
      };

      setMessages(prev => [...prev, assistantMsg]);
      speakText(assistantMsg.text);

      // Trigger memory update parent signal if we discussed preferences or profile
      if (onMemoryTrigger && (textToSend.toLowerCase().includes("memory") || textToSend.toLowerCase().includes("preference"))) {
        onMemoryTrigger();
      }
    } catch (error: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `msg-error-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
          role: "assistant",
          text: `[ERROR] Failed to compile message pathway: ${error.message || "Network Timeout."}`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const msg = input;
    setInput("");
    handleSendMessage(msg, false);
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Dossier Comm Loop
          </span>
        </div>
        <div className="flex items-center space-x-2.5">
          {/* Language Selector Dropdown */}
          <select
            value={voiceLang}
            onChange={(e) => setVoiceLang(e.target.value)}
            className="bg-black border border-white/10 text-white/70 text-[9px] font-mono rounded px-2 py-0.5 min-w-[95px] uppercase tracking-wider outline-none focus:border-gold/45 cursor-pointer h-6"
            title="Communication Language"
          >
            <option value="en-US" className="bg-[#0D0D0D] text-white">ENGLISH</option>
            <option value="en-PK" className="bg-[#0D0D0D] text-white">ROMAN URDU (MIX)</option>
            <option value="ur-PK" className="bg-[#0D0D0D] text-white">URDU (اردو)</option>
            <option value="es-ES" className="bg-[#0D0D0D] text-white">SPANISH</option>
            <option value="fr-FR" className="bg-[#0D0D0D] text-white">FRENCH</option>
            <option value="de-DE" className="bg-[#0D0D0D] text-white">GERMAN</option>
            <option value="ja-JP" className="bg-[#0D0D0D] text-white">JAPANESE</option>
            <option value="ar-SA" className="bg-[#0D0D0D] text-white">ARABIC</option>
          </select>

          {/* Web Search Grounding Toggle */}
          <button 
            onClick={() => setUseSearch(!useSearch)}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded text-[9px] font-mono border uppercase tracking-wider transition-all ${
              useSearch 
                ? "bg-gold/10 border-gold/40 text-gold shadow-sm" 
                : "bg-black border-white/10 text-white/40 hover:text-white/70"
            }`}
            title="Real-time Web Search Grounding"
          >
            <Compass className={`w-3 h-3 ${useSearch ? "animate-spin text-gold" : ""}`} />
            <span>Search</span>
          </button>

          {/* Sound Toggle */}
          <button 
            onClick={() => {
              setIsMuted(!isMuted);
              window.speechSynthesis.cancel();
            }}
            className="text-white/40 hover:text-gold transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-white/20" /> : <Volume2 className="w-4 h-4 text-gold" />}
          </button>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-white/10">
        
        {/* Sound Waves & Mic Module */}
        <div className="flex flex-col items-center justify-start p-6 md:w-2/5 bg-[#090909] border-r border-gold/10 relative overflow-y-auto scrollbar-thin">
          {/* Subtle Backing Grid Lines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
          
          {/* Real-estate tactical focus HUD brackets */}
          <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-gold/30 pointer-events-none" />
          <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-gold/30 pointer-events-none" />
          <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-gold/30 pointer-events-none" />
          <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-gold/30 pointer-events-none" />
          
          <div className="relative flex items-center justify-center w-40 h-40 border border-gold/5 rounded-full p-4 bg-gold/[0.01] shadow-[inset_0_0_15px_rgba(214,175,55,0.02)]">
            {/* Compass rotating ticks */}
            <div className="absolute inset-0 border border-dashed border-gold/10 rounded-full animate-[spin_45s_linear_infinite] pointer-events-none" />
            
            {/* Elegant sound waves ring */}
            <AnimatePresence>
              {isRecording && (
                <motion.div 
                  key="wave-inner"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: [1, 1.8, 1], opacity: [0, 0.2, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  className="absolute inset-0 border border-gold/40 rounded-full"
                />
              )}
              {isRecording && (
                <motion.div 
                  key="wave-outer"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: [1, 2.3, 1], opacity: [0, 0.1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut", delay: 0.4 }}
                  className="absolute inset-0 border border-white/20 rounded-full"
                />
              )}
              {isLoading && (
                <motion.div 
                  key="wave-loading"
                  initial={{ opacity: 0 }}
                  animate={{ rotate: 360, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                  className="absolute inset-0 border border-dashed border-gold/30 rounded-full"
                />
              )}
            </AnimatePresence>

            {/* Core Orb Module */}
            <button 
              onClick={toggleSpeech}
              className={`relative z-10 w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-500 border cursor-pointer ${
                isRecording 
                  ? "bg-red-950/20 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]" 
                  : isLoading 
                  ? "bg-gold/10 border-gold shadow-[0_0_20px_rgba(212,175,55,0.2)] animate-pulse" 
                  : "bg-[#121212] border-white/15 hover:border-gold/40 hover:shadow-[0_0_15px_rgba(212,175,55,0.15)]"
              }`}
            >
              <AnimatePresence mode="wait">
                {isRecording ? (
                  <motion.div 
                    key="mic-on"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="text-center"
                  >
                    <Mic className="w-8 h-8 text-red-500 mx-auto animate-bounce drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                    <span className="text-[10px] font-mono text-red-400 font-semibold block mt-1">
                      {recordingTimer}s REC
                    </span>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="mic-off"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="text-center"
                  >
                    <MicOff className="w-8 h-8 text-gold mx-auto drop-shadow-[0_0_10px_rgba(214,175,55,0.5)]" />
                    <span className="text-[9px] font-mono text-gold font-bold block mt-1 uppercase tracking-widest">
                      Voice Unit
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>

          <div className="mt-4 text-center px-4">
            <p className="text-[10px] font-mono text-white/40 leading-relaxed">
              {isRecording 
                ? "Recording voice waves... Speak clearly. Or wait for the automated simulation." 
                : "Select the Voice Unit to activate conversational guidance."
              }
            </p>
          </div>

          {/* Holographic Voice Core Diagnostics Banner */}
          <div className="mt-4 w-full bg-[#111111] border border-gold/20 rounded-lg p-3 text-left font-mono relative overflow-hidden">
            {/* Glow accent */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            
            <div className="flex items-start space-x-2.5">
              <AlertCircle className="w-4 h-4 text-gold shrink-0 mt-0.5 animate-pulse" />
              <div className="space-y-1 flex-1">
                <div className="text-[9px] font-bold text-gold uppercase tracking-wider flex items-center justify-between">
                  <span>Voice Core Diagnostics</span>
                  <span className="px-1.5 py-0.5 bg-gold/10 border border-gold/20 text-gold rounded text-[7px] font-semibold animate-pulse">
                    {(micError || !isSpeechSupported) ? "IFRAME BLOCK" : "ADVISORY"}
                  </span>
                </div>
                
                <p className="text-[10px] text-white/70 leading-relaxed">
                  Browser sandbox rules restrict speech capture inside live preview containers.
                </p>

                <div className="pt-1.5 mt-1 border-t border-white/5 space-y-1.5">
                  <div className="text-[9px] text-white/50 leading-relaxed">
                    <span className="text-gold font-bold">✔ TO ENABLE:</span> Click the <strong className="text-white font-medium">"Open in New Tab"</strong> icon at the top right of the screen.
                  </div>
                  <div className="text-[9px] text-white/40 leading-relaxed">
                    In the standalone browser tab, click the microphone button and grant permission when prompted.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Holographic Real Estate Target HUD Card */}
          <div className="mt-5 w-full bg-[#111] border border-gold/15 rounded-lg p-3 text-left font-mono relative overflow-hidden select-text">
            {/* Glow line */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            
            <div className="flex items-center justify-between text-[8px] text-gold/60 uppercase mb-2 tracking-wider">
              <span className="flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                <span>Orbital Target Locked</span>
              </span>
              <span>Ref: #225-F</span>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-white tracking-wide uppercase">
                225 Forest Street
              </div>
              <div className="text-[9px] text-white/40 leading-relaxed border-b border-white/5 pb-1.5">
                Quiet zone residential. Close to schools, parks, &amp; public transport. Near fine dining/shopping options.
              </div>
              
              {/* Technical parameter grid */}
              <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px]">
                <div className="flex justify-between border-r border-white/5 pr-2">
                  <span className="text-white/30">LAYOUT:</span>
                  <span className="text-white font-medium">4B / 2B</span>
                </div>
                <div className="flex justify-between pl-1">
                  <span className="text-white/30">SPACE:</span>
                  <span className="text-white font-medium">2,000 SQFT</span>
                </div>
                <div className="flex justify-between border-r border-white/5 pr-2">
                  <span className="text-white/30">BUILT:</span>
                  <span className="text-white font-medium">1960</span>
                </div>
                <div className="flex justify-between pl-1">
                  <span className="text-white/30">STATE:</span>
                  <span className="text-gold font-bold">RENOVATED</span>
                </div>
              </div>
              
              <div className="pt-1.5 border-t border-white/5 flex items-center justify-between">
                <span className="text-[8px] text-white/30">MONTHLY LEASE:</span>
                <span className="text-xs text-gold font-extrabold">$2,500 / MO</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Conversation Panels */}
        <div className="flex-1 flex flex-col min-h-0 bg-black/10">
          <div 
            ref={scrollRef}
            className="flex-1 p-5 overflow-y-auto space-y-5 scrollbar-thin"
          >
            {messages.map((m, idx) => (
              <div 
                key={`vp-${m.id}-${idx}`}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center space-x-1.5 mb-1.5 font-mono text-[9px] uppercase tracking-wider text-white/40">
                  {m.role === "user" ? (
                    <>
                      {m.isVoice && <Mic className="w-2.5 h-2.5 text-gold" />}
                      <span className="font-semibold text-white/60">Operator Ahmad</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-2.5 h-2.5 text-gold" />
                      <span className="font-semibold text-gold">MARK XXXIX-OR</span>
                    </>
                  )}
                  <span>•</span>
                  <span>{m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                </div>
                
                <div 
                  className={`max-w-[90%] px-4 py-3 rounded-xl text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-white/5 border border-white/15 text-white rounded-tr-none"
                      : "bg-[#121212] border border-white/10 text-white/80 rounded-tl-none font-serif italic"
                  }`}
                >
                  {m.text}
                  
                  {/* Sources Grounding links */}
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-white/10">
                      <span className="text-[9px] font-mono text-white/30 uppercase block mb-1.5">
                        Verified references:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources.map((src, sIdx) => (
                          <a 
                            key={`src-${sIdx}-${src.uri || sIdx}`}
                            href={src.uri}
                            target="_blank"
                            referrerPolicy="no-referrer"
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#161616] border border-white/10 text-[9px] font-mono text-gold hover:text-white hover:border-gold/30 transition-colors"
                          >
                            <Compass className="w-2.5 h-2.5 shrink-0" />
                            <span className="max-w-[120px] truncate">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start animate-pulse">
                <span className="text-[9px] font-mono text-gold/60 uppercase mb-1.5">Analysing input vectors...</span>
                <div className="bg-[#121212] border border-white/10 rounded-xl rounded-tl-none px-4 py-3 text-xs flex items-center space-x-1.5 text-gold font-mono">
                  <span className="font-extrabold text-gold">⚙️</span>
                  <span>Synthesizing neural model responses...</span>
                </div>
              </div>
            )}
          </div>

          {/* Text Input Block */}
          <form onSubmit={handleTextSubmit} className="p-3 border-t border-white/10 bg-black/20">
            <div className="flex items-center space-x-2 bg-[#0C0C0C] border border-white/10 focus-within:border-gold/45 rounded-xl px-3.5 py-2.5 transition-all">
              <MessageSquare className="w-4 h-4 text-white/30 shrink-0" />
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="Ask simulated voice or enter search guidelines..."
                className="flex-1 bg-transparent text-xs text-white placeholder-white/20 focus:outline-none focus:ring-0"
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-1.5 bg-white/5 border border-white/15 text-gold rounded-lg disabled:opacity-30 transition-all cursor-pointer hover:bg-white/10"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
