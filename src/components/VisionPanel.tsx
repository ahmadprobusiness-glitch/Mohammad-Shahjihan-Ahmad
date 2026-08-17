import React, { useState, useRef, useEffect } from "react";
import { Camera, Video, VideoOff, Sparkles, Loader2, Compass, Eye, AlertCircle, RefreshCw, Crosshair, HelpCircle, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function VisionPanel() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [scanMode, setScanMode] = useState<"tracking" | "matrix" | "thermal" | "normal">("tracking");
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stop stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, [stream]);

  // Handle stream assignment
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, isCameraActive]);

  // Activate Real Webcam
  const startCamera = async () => {
    setError("");
    setCapturedImage(null);
    setAnalysis("");
    setIsSimulating(false);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" }
      });
      setStream(mediaStream);
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn("Camera access denied or unavailable. Fallback to Simulated Core Feed.", err);
      setError("Webcam interface denied/unsupported. Activating simulated sub-orbital vision feed.");
      startSimulation();
    }
  };

  // Stop Webcam
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
    setIsSimulating(false);
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
  };

  // Activate Simulated Feed
  const startSimulation = () => {
    setIsCameraActive(false);
    setIsSimulating(true);
    setCapturedImage(null);
    setAnalysis("");

    // Draw some dynamic elements on an offscreen canvas to render inside the camera box
    if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    
    simulationIntervalRef.current = setInterval(() => {
      drawSimulatedFrame();
    }, 150);
  };

  const drawSimulatedFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear and draw grid
    const width = canvas.width;
    const height = canvas.height;
    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, width, height);

    // Matrix grid background
    ctx.strokeStyle = "rgba(214, 175, 55, 0.05)";
    ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Moving scanline
    const scanY = (Date.now() / 8) % height;
    ctx.strokeStyle = "rgba(214, 175, 55, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, scanY);
    ctx.lineTo(width, scanY);
    ctx.stroke();

    // Simulated concentric target radar rings
    const centerX = width / 2;
    const centerY = height / 2;
    ctx.strokeStyle = "rgba(214, 175, 55, 0.15)";
    ctx.lineWidth = 1.5;

    // Pulse diameter
    const d1 = (Date.now() / 15) % 150 + 20;
    ctx.beginPath();
    ctx.arc(centerX, centerY, d1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 80, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair target box
    ctx.strokeStyle = "rgba(214, 175, 55, 0.5)";
    ctx.lineWidth = 2;
    const boxSize = 100;
    ctx.strokeRect(centerX - boxSize/2, centerY - boxSize/2, boxSize, boxSize);

    // Corner brackets
    ctx.beginPath();
    ctx.moveTo(centerX - boxSize/2, centerY - boxSize/2 + 20);
    ctx.lineTo(centerX - boxSize/2, centerY - boxSize/2);
    ctx.lineTo(centerX - boxSize/2 + 20, centerY - boxSize/2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX + boxSize/2, centerY - boxSize/2 + 20);
    ctx.lineTo(centerX + boxSize/2, centerY - boxSize/2);
    ctx.lineTo(centerX + boxSize/2 - 20, centerY - boxSize/2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX - boxSize/2, centerY + boxSize/2 - 20);
    ctx.lineTo(centerX - boxSize/2, centerY + boxSize/2);
    ctx.lineTo(centerX - boxSize/2 + 20, centerY + boxSize/2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX + boxSize/2, centerY + boxSize/2 - 20);
    ctx.lineTo(centerX + boxSize/2, centerY + boxSize/2);
    ctx.lineTo(centerX + boxSize/2 - 20, centerY + boxSize/2);
    ctx.stroke();

    // Text metrics
    ctx.fillStyle = "rgba(214, 175, 55, 0.7)";
    ctx.font = "10px monospace";
    ctx.fillText("TARGET: SYSTEM OPERATOR", centerX + boxSize/2 + 10, centerY - 20);
    ctx.fillText("BIO-SIGNATURE: NOMINAL", centerX + boxSize/2 + 10, centerY);
    ctx.fillText("GRID RESOLUTION: 1080P", centerX + boxSize/2 + 10, centerY + 20);

    ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.fillText("RESONANCE COMPASS ACTIVE", 20, 30);
    ctx.fillText(`COORD X: ${((Date.now()/50)%180 - 90).toFixed(4)}`, 20, height - 40);
    ctx.fillText(`COORD Y: ${((Date.now()/70)%180 - 90).toFixed(4)}`, 20, height - 20);

    // Animated sine wave
    ctx.strokeStyle = "rgba(214, 175, 55, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < width; x += 5) {
      const y = centerY + Math.sin(x / 20 + Date.now() / 150) * 15 + (height/3);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  // Capture Snapshot
  const captureSnapshot = () => {
    let dataUrl = "";

    if (isCameraActive && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Set canvas to video size
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL("image/png");
      }
    } else if (isSimulating && canvasRef.current) {
      // In simulation, we just capture the canvas as is
      dataUrl = canvasRef.current.toDataURL("image/png");
    }

    if (dataUrl) {
      setCapturedImage(dataUrl);
      analyzeSnapshot(dataUrl);
    } else {
      setError("Failed to capture frame. Please make sure the camera or simulation is actively running.");
    }
  };

  // Send to server-side Gemini API
  const analyzeSnapshot = async (base64DataUrl: string) => {
    setIsLoading(true);
    setAnalysis("");
    setError("");

    try {
      const rawBase64 = base64DataUrl.split(",")[1];
      const prompt = customPrompt.trim() || "Identify the objects, layout, and describe this environment scan in a helpful, high-impact Jarvis style report. Focus on technical features.";

      const res = await fetch("/api/analyze-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: "vision-capture.png",
          fileType: "image/png",
          fileData: rawBase64,
          prompt: prompt
        })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAnalysis(data.analysis || "Analysis complete. System profiles report nominal parameters.");
    } catch (err: any) {
      setError(`[VISION ERROR] Failed to compute neural payload: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <Eye className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Orbital Vision Core (Webcam)
          </span>
        </div>
        <div className="flex items-center space-x-2.5">
          {/* Scan Filter Options */}
          <div className="hidden sm:flex items-center space-x-1 bg-black p-0.5 border border-white/10 rounded">
            <button 
              onClick={() => setScanMode("tracking")}
              className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider transition-colors ${
                scanMode === "tracking" ? "bg-gold/15 text-gold" : "text-white/40 hover:text-white/80"
              }`}
            >
              Tracking
            </button>
            <button 
              onClick={() => setScanMode("matrix")}
              className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider transition-colors ${
                scanMode === "matrix" ? "bg-gold/15 text-gold" : "text-white/40 hover:text-white/80"
              }`}
            >
              Matrix
            </button>
            <button 
              onClick={() => setScanMode("thermal")}
              className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider transition-colors ${
                scanMode === "thermal" ? "bg-gold/15 text-gold" : "text-white/40 hover:text-white/80"
              }`}
            >
              Thermal
            </button>
            <button 
              onClick={() => setScanMode("normal")}
              className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider transition-colors ${
                scanMode === "normal" ? "bg-gold/15 text-gold" : "text-white/40 hover:text-white/80"
              }`}
            >
              Standard
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 p-5 overflow-y-auto space-y-5 scrollbar-thin">
        {/* Error / System fallback indicator */}
        {error && (
          <div className="flex items-start space-x-2.5 p-3.5 bg-red-950/20 border border-red-500/25 rounded-lg text-xs text-red-400 font-mono">
            <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold">SYSTEM MESSAGE</span>
              <p className="text-[11px] text-red-300 leading-normal">{error}</p>
            </div>
          </div>
        )}

        {/* Video stream container */}
        <div className="relative aspect-video bg-black border border-white/10 rounded-xl overflow-hidden group">
          {/* Interactive Scanning HUD Borders */}
          <div className="absolute inset-0 pointer-events-none border border-gold/15 z-10" />
          
          {/* Scan Filters Grid overlays */}
          {scanMode === "tracking" && (isCameraActive || isSimulating) && (
            <div className="absolute inset-0 pointer-events-none z-10">
              {/* Outer target frame */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-gold" />
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-gold" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-gold" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-gold" />

              {/* Centered crosshair */}
              <div className="absolute inset-0 flex items-center justify-center">
                <Crosshair className="w-10 h-10 text-gold/60 animate-pulse" />
              </div>
            </div>
          )}

          {scanMode === "matrix" && (isCameraActive || isSimulating) && (
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(rgba(214,175,55,0.065)_1.5px,transparent_1.5px)] bg-[size:16px_16px] z-10" />
          )}

          {scanMode === "thermal" && (isCameraActive || isSimulating) && (
            <div className="absolute inset-0 pointer-events-none bg-amber-500/10 mix-blend-color-burn z-10" />
          )}

          {/* Actual Video Element */}
          <video 
            ref={videoRef}
            autoPlay 
            playsInline 
            className={`w-full h-full object-cover transition-all duration-300 ${
              !isCameraActive ? "hidden" : ""
            } ${scanMode === "thermal" ? "hue-rotate-180 saturate-200 contrast-125" : ""}`}
          />

          {/* Offscreen / Simulator Canvas Element */}
          <canvas 
            ref={canvasRef}
            width={640}
            height={480}
            className={`w-full h-full object-cover transition-all duration-300 ${
              (isCameraActive && !capturedImage) ? "hidden" : ""
            } ${scanMode === "thermal" && isSimulating ? "hue-rotate-180 saturate-200 contrast-125" : ""}`}
          />

          {/* No stream active backdrop */}
          {!isCameraActive && !isSimulating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-[#090909]">
              <div className="p-4 bg-white/[0.02] border border-white/10 rounded-full text-gold mb-3.5">
                <VideoOff className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-semibold font-mono uppercase tracking-widest text-white">Vision Stream Offline</h3>
              <p className="text-[11px] font-mono text-white/30 max-w-[280px] mt-1.5 leading-relaxed">
                Unlock real-time visual analysis or select simulated orbital tracking to test Mark 39's multimodal systems.
              </p>
              
              <div className="flex space-x-3 mt-5">
                <button 
                  onClick={startCamera}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-gold/10 hover:bg-gold/20 border border-gold/45 text-gold text-xs font-mono uppercase tracking-wider rounded transition-colors cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Mount Camera</span>
                </button>
                <button 
                  onClick={startSimulation}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 text-xs font-mono uppercase tracking-wider rounded transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Simulate Feed</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Overlay Hud text */}
          {(isCameraActive || isSimulating) && (
            <div className="absolute top-4 left-4 bg-black/75 border border-white/10 rounded px-2.5 py-1 text-[9px] font-mono text-gold flex items-center space-x-1.5 z-20">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
              <span className="uppercase tracking-widest">
                {isCameraActive ? "WEB-REC STREAM" : "ORBITAL SCAN"}
              </span>
            </div>
          )}
        </div>

        {/* Action Input panel */}
        {(isCameraActive || isSimulating) && (
          <div className="bg-black/30 border border-white/10 rounded-xl p-4.5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-[9px] font-mono uppercase tracking-widest text-white/40">Custom Visual Inquiry:</span>
                <span className="text-[8px] font-mono text-gold/50">Leave empty for standard telemetry breakdown</span>
              </div>
              <input 
                type="text"
                value={customPrompt}
                onChange={e => setCustomPrompt(e.target.value)}
                disabled={isLoading}
                placeholder="e.g. Identify this workspace layout, estimate ambient lumens, analyze target signatures..."
                className="w-full bg-[#0D0D0D] border border-white/10 focus:border-gold/45 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-white/20 focus:outline-none"
              />
            </div>

            <div className="flex space-x-3">
              <button 
                onClick={captureSnapshot}
                disabled={isLoading}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gold/10 hover:bg-gold/20 border border-gold text-gold text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
                <span>Capture &amp; Analyze Frame</span>
              </button>

              <button 
                onClick={stopCamera}
                className="px-4 py-3 bg-red-950/20 hover:bg-red-950/40 border border-red-500/25 text-red-400 text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer"
              >
                <VideoOff className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Results Screen */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-10 space-y-3.5 text-gold/80 animate-pulse">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
            <span className="text-[10px] font-mono uppercase tracking-wider">Decoding visual grid coordinates &amp; neural vectors...</span>
          </div>
        )}

        {!isLoading && analysis && (
          <div className="bg-black/20 border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center space-x-1.5 text-gold">
                <Sparkles className="w-4 h-4 text-gold animate-pulse" />
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] font-bold">
                  Mark-39 Multimodal Vision Digest
                </span>
              </div>
              <span className="text-[8px] font-mono text-white/30 uppercase">Neural scan complete</span>
            </div>
            
            <div className="text-white/80 text-[13px] font-serif italic leading-relaxed space-y-2.5 select-text whitespace-pre-wrap">
              {analysis}
            </div>

            <div className="border-t border-white/5 pt-3.5 flex items-center space-x-2 text-[10px] font-mono text-white/30">
              <Shield className="w-3.5 h-3.5 text-gold/50" />
              <span>SCAN SIGNATURE VERIFIED BY STARBOOST SHIELD ENGINE</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
