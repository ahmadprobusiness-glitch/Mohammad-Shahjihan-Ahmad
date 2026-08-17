import React, { useState, useRef } from "react";
import { Upload, FileUp, Sparkles, Loader2, RefreshCw, AlertCircle } from "lucide-react";

export default function FileAnalyzer() {
  const [file, setFile] = useState<{ name: string; type: string; base64: string } | null>(null);
  const [prompt, setPrompt] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (selectedFile: File) => {
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).split(",")[1];
      setFile({
        name: selectedFile.name,
        type: selectedFile.type || "application/octet-stream",
        base64: base64String
      });
    };
    reader.onerror = () => {
      setError("Failed to parse file structure.");
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setIsLoading(true);
    setAnalysis("");
    setError("");

    try {
      const res = await fetch("/api/analyze-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileType: file.type,
          fileData: file.base64,
          prompt: prompt.trim() || undefined
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setAnalysis(data.analysis || "No response content compiled from the file analysis.");
    } catch (err: any) {
      setError(`[ANALYSIS FAILED] ${err.message || "Endpoint error."}`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setAnalysis("");
    setPrompt("");
    setError("");
  };

  return (
    <div className="flex flex-col h-full bg-[#0D0D0D] border border-white/10 rounded-xl overflow-hidden shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#121212] border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <FileUp className="w-4 h-4 text-gold" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-semibold text-white/70">
            Holographic File Analyzer
          </span>
        </div>
        {file && (
          <button 
            onClick={clearFile}
            className="text-[10px] font-mono text-red-400 hover:text-red-300 transition-colors cursor-pointer uppercase tracking-wider"
          >
            Clear Upload
          </button>
        )}
      </div>

      <div className="flex-1 p-5 overflow-y-auto space-y-4.5 scrollbar-thin">
        {/* Error message */}
        {error && (
          <div className="flex items-start space-x-2 p-3 bg-red-950/20 border border-red-500/25 rounded-lg text-xs text-red-400 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Drag & Drop Area */}
        {!file ? (
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              isDragActive 
                ? "border-gold bg-gold/5" 
                : "border-white/10 bg-black/10 hover:border-gold/30"
            }`}
          >
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileInput}
              className="hidden"
            />
            <Upload className={`w-8 h-8 mb-3 ${isDragActive ? "text-gold animate-bounce" : "text-white/30"}`} />
            <p className="text-xs font-semibold text-white/80 font-mono uppercase tracking-widest">
              Drag &amp; Drop Asset
            </p>
            <p className="text-[10px] text-white/30 font-mono mt-1.5 leading-relaxed">
              Supports Source Code, PDFs, CSVs, or Images. Click to browse.
            </p>
          </div>
        ) : (
          <div className="bg-black border border-white/10 rounded-xl p-4 space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gold/5 border border-gold/30 rounded-lg text-gold">
                  <FileUp className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white/90 truncate max-w-[180px] md:max-w-[280px]">
                    {file.name}
                  </p>
                  <p className="text-[9px] text-white/30">
                    {file.type}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[9px] uppercase tracking-widest text-white/40">Analysis Intent:</span>
              <input 
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isLoading}
                placeholder="e.g. Find potential bugs / Summarize structure / Extract key items..."
                className="w-full bg-[#0D0D0D] border border-white/10 focus:border-gold/45 rounded-lg px-3 py-2 text-xs text-white placeholder-white/20 focus:outline-none"
              />
            </div>

            <button 
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full flex items-center justify-center space-x-1.5 px-3.5 py-2.5 bg-gold/10 hover:bg-gold/20 border border-gold/30 hover:border-gold text-gold text-xs font-mono uppercase tracking-wider rounded-lg transition-all cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Initialize System Breakdown</span>
            </button>
          </div>
        )}

        {/* Results Stream */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center h-48 space-y-3 text-gold/80 animate-pulse">
            <Loader2 className="w-7 h-7 animate-spin text-gold" />
            <span className="text-[10px] font-mono uppercase tracking-wider">Decoding source headers and neural vectors...</span>
          </div>
        )}

        {!isLoading && analysis && (
          <div className="bg-black/20 border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center space-x-1.5 text-gold border-b border-white/10 pb-2.5">
              <Sparkles className="w-4 h-4 text-gold animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] font-bold">
                Mark-39 Analysis Digest
              </span>
            </div>
            
            <div className="text-white/80 text-[13px] font-serif italic leading-relaxed space-y-2 select-text whitespace-pre-wrap">
              {analysis}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
