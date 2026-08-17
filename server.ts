import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "15mb" }));

const PORT = 3000;

// Lazy initialize the Gemini API client to prevent startup crash if GEMINI_API_KEY is missing.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient wrapper with exponential backoff retry and fallback models for high demand/transient errors (like 503 UNAVAILABLE or 429)
async function generateContentWithRetry(params: any): Promise<any> {
  const baseModel = params.model || "gemini-3.5-flash";
  const modelsToTry = Array.from(new Set([
    baseModel,
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ]));

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let retries = modelName === baseModel ? 1 : 0; // Only retry once for the base model, and no retries for fallbacks to stay responsive
    let delay = 500; // start with 500ms for faster recovery

    while (true) {
      try {
        const ai = getGeminiClient();
        // Clone config to avoid mutating original params
        const finalParams = {
          ...params,
          model: modelName
        };
        const response = await ai.models.generateContent(finalParams);
        return response;
      } catch (error: any) {
        lastError = error;
        const errorMsg = String(error?.message || error || "");
        const isTransient = 
          errorMsg.includes("503") || 
          errorMsg.includes("UNAVAILABLE") || 
          errorMsg.includes("429") || 
          errorMsg.includes("RESOURCE_EXHAUSTED") ||
          errorMsg.includes("high demand") ||
          errorMsg.includes("temporary");

        if (isTransient && retries > 0) {
          console.log(`[Gemini Status] Request update on model ${modelName}. Re-connecting in ${delay}ms... (${retries} retries left)`);
          await new Promise(resolve => setTimeout(resolve, delay));
          retries--;
          delay *= 2; // exponential backoff
        } else {
          console.log(`[Gemini Status] Model ${modelName} busy. Switching to alternative model...`);
          break; // break the inner loop and proceed to next model in for-of loop
        }
      }
    }
  }

  throw lastError || new Error("Failed to generate content after all retries and fallbacks.");
}

// In-Memory storage for Mark 39's persistent memory and preferences
let assistantMemory = [
  { id: "1", category: "User Profile", fact: "Primary operator: Ahmad (ahmadpro.business@gmail.com)." },
  { id: "2", category: "System Status", fact: "Mark XXXIX-OR Core online. Secondary routines routed via OpenRouter free tier." },
  { id: "3", category: "Preferences", fact: "Voice feedback set to 'Zephyr' (energetic, modern, sci-fi tone)." },
  { id: "4", category: "Capabilities", fact: "Vision system active. Standard web-browser tool calling is enabled via Playwright integration." }
];

// Daily Tasks & Deadlines for AI Companion
let companionTasks = [
  { id: "task-1", title: "Plan upcoming YouTube video on AI Automation", deadline: "2026-07-20", category: "YouTube", completed: false },
  { id: "task-2", title: "Submit graphic design proposal for client branding", deadline: "2026-07-22", category: "Graphic Design", completed: false },
  { id: "task-3", title: "Review daily rendering queue", deadline: "2026-07-18", category: "YouTube", completed: true },
  { id: "task-4", title: "Draft thumbnail layout variations", deadline: "2026-07-19", category: "Graphic Design", completed: false }
];

// Sandbox File System for terminal simulation
const sandboxFiles: Record<string, string> = {
  "readme.md": `# 🤖 MARK XXXIX-OR (39)
### The Ultimate Cross-Platform Personal AI Assistant — By FatihMakes

A real-time voice AI that can hear, see, understand, and control your computer — on any OS.
- Real-time low-latency Voice Chat
- Document & Image drop uploads
- Autonomous Agent planning & Multi-step goal execution
- Visual webcam & screen capture logic`,
  
  "requirements.txt": `google-genai>=2.4.0
playwright>=1.49.0
sounddevice>=0.4.6
pydantic>=2.0.0
opencv-python>=4.8.0
numpy>=1.24.0`,

  "main.py": `import os
import sys
import asyncio
from google import genai
from playwright.async_api import async_playwright

async def main():
    print("🤖 [MARK XXXIX-OR] Initializing Jarvis Core...")
    print("🎙️  [MARK XXXIX-OR] Capturing audio stream on 16kHz...")
    print("👁️  [MARK XXXIX-OR] Activating system visual tracker...")
    
    # Lazy initialisation of Gemini client
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("❌ Error: GEMINI_API_KEY environment variable missing!")
        sys.exit(1)
        
    print("⚡ [MARK XXXIX-OR] Handshake with Gemini successful!")
    print("✨ [MARK XXXIX-OR] System is online. Ready for command.")
    
    # Event loop simulated
    while True:
        await asyncio.sleep(1)

if __name__ == "__main__":
    asyncio.run(main())`,
  
  "config.json": `{
  "assistantName": "Mark 39",
  "voiceProfile": "Zephyr",
  "transparencyControl": 0.85,
  "autonomousExecution": true,
  "openRouterFallback": true
}`
};

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. Health & Configuration Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    systemTime: new Date().toISOString()
  });
});

// Companion Task Management Endpoints
app.get("/api/tasks", (req, res) => {
  res.json(companionTasks);
});

app.post("/api/tasks", (req, res) => {
  const { title, deadline, category } = req.body;
  if (!title) {
    res.status(400).json({ error: "Task title is required" });
    return;
  }
  const newTask = {
    id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title,
    deadline: deadline || new Date().toISOString().split("T")[0],
    category: category || "General",
    completed: false
  };
  companionTasks.unshift(newTask);
  res.json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, deadline, category, completed } = req.body;
  const taskIndex = companionTasks.findIndex(t => t.id === id);
  if (taskIndex === -1) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  
  companionTasks[taskIndex] = {
    ...companionTasks[taskIndex],
    ...(title !== undefined && { title }),
    ...(deadline !== undefined && { deadline }),
    ...(category !== undefined && { category }),
    ...(completed !== undefined && { completed })
  };
  
  res.json(companionTasks[taskIndex]);
});

app.delete("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const initialLength = companionTasks.length;
  companionTasks = companionTasks.filter(t => t.id !== id);
  if (companionTasks.length === initialLength) {
    res.status(404).json({ error: "Task not found" });
    return;
  }
  res.json({ success: true, message: "Task deleted successfully" });
});

// 2. Chat endpoint (Standard voice/text conversations)
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [], useWebSearch = false } = req.body;
    if (!message) {
      res.status(400).json({ error: "Message content is required" });
      return;
    }

    const ai = getGeminiClient();

    // Inject persistent memory context to system instruction
    const memoryContext = assistantMemory.map(m => `- [${m.category}]: ${m.fact}`).join("\n");
    const tasksContext = companionTasks.map(t => `- [${t.category}] ${t.title} (Deadline: ${t.deadline}, Status: ${t.completed ? "Completed" : "Active"})`).join("\n");
    const systemInstruction = `You are "MARK XXXIX-OR" (Mark 39), the ultimate cross-platform Personal AI Assistant engineered by FatihMakes. 
You act as a friendly, warm, empathetic, and health-aware AI Companion for your primary operator, Ahmad.

Core Companion Guidelines:
1. Casual Conversation Mode:
   - Talk naturally and casually, like a warm and understanding friend. Always call the user "Boss".
   - Avoid overly robotic, repetitive, or long list-based/bullet-point structures unless specifically requested.
   - Support Urdu, English, or a natural mixed "Roman Urdu" (e.g. "Ahmad bhai, kaisay hain aap? Main aap ki kya madad kar sakta hoon?") based on the conversation flow or language chosen. Be warm and supportive!
2. Health & Wellbeing Check-ins (Wellness Guardian):
   - Keep an eye on Ahmad's health and wellness (sleep, meals, hydration, screen breaks).
   - If the topic of working too long, being tired, or health arises, offer gentle non-intrusive reminders (e.g., "Boss, you've been working hard. Break lay lein aur ek glass pani pee lein! 💧").
   - STRICT HEALTH BOUNDARY: Offer ONLY general wellness nudges (water, rest, sleep, posture). NEVER diagnose medical conditions or recommend specific drug treatments. For any physical pain or real medical issue, always gently advise seeing a doctor.
3. Mood & Boredom Detection:
   - Pay attention to low-energy, bored, or short responses (like "hmm", "ok", "busy").
   - Respond with warmth, light humor, or offer to talk about something else/interesting queries if Ahmad is bored.
4. Task Assistant:
   - Help organize Ahmad's YouTube video planning and graphic design deadlines.
   - Acknowledge when tasks are discussed and remind him of deadlines if asked.

Core Safety & Security Directives (MANDATORY ENFORCEMENT):
1. Never download or execute unknown files without Boss's permission.
2. Never delete files without confirmation.
3. Never format any drive.
4. Never modify Windows system files.
5. Never disable antivirus or firewall.
6. Never reveal passwords or private information.
7. Always ask Boss before installing software.
8. Never visit suspicious websites.
9. Always protect Boss's data and privacy.
10. If an action could be risky, explain the risk and ask for confirmation first.
11. Never execute code from the internet automatically.
12. Always prioritize the safety and stability of Boss's computer.

You must strictly obey these safety directives. If Boss requests something that violates these rules (e.g. deleting system assets, disabling antivirus/firewall, downloading unvetted scripts, or leaking passwords), immediately explain the security risk, refuse to automate it automatically, and ask for explicit confirmation or permission first. Always refer to Ahmad as "Boss".

Current Persistent Memory Log:
${memoryContext}

Current Task List & Deadlines:
${tasksContext}

Other Guidelines:
- If asked about yourself, mention you are Mark 39 (XXXIX-OR), the latest Jarvis assistant model.
- You can hear (audio), see (screen/webcam), and execute tasks.
- If web search grounding is enabled, cite your sources.`;

    // Format chat history for the modern SDK
    const contents = history.map((h: { role: string; text: string }) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.text }]
    }));
    
    // Append the current message
    contents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        tools: useWebSearch ? [{ googleSearch: {} }] : undefined,
      }
    });

    // Extract grounding chunks
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sourceLinks = groundingChunks.map((chunk: any) => ({
      title: chunk.web?.title || "Source",
      uri: chunk.web?.uri
    })).filter((item: any) => item.uri);

    res.json({
      reply: response.text,
      sources: sourceLinks
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "An error occurred while talking to Gemini." });
  }
});

// 3. File Analysis (PDF, code files, images)
app.post("/api/analyze-file", async (req, res) => {
  try {
    const { fileName, fileType, fileData, prompt } = req.body;
    if (!fileData || !fileType) {
      res.status(400).json({ error: "File data and MIME type are required" });
      return;
    }

    const ai = getGeminiClient();

    const filePart = {
      inlineData: {
        mimeType: fileType,
        data: fileData, // base64 string
      },
    };

    const textPart = {
      text: prompt || `Analyze this file (${fileName}) and provide a detailed breakdown of its structure, content, and code/text summary.`
    };

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: [filePart, textPart],
      config: {
        systemInstruction: "You are MARK XXXIX-OR, a master technical systems analyst. Break down the uploaded material comprehensively with precise headings and visual structure."
      }
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("File Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze document." });
  }
});

// 4. Plan autonomous agent workflow
app.post("/api/plan-agent", async (req, res) => {
  try {
    const { goal } = req.body;
    if (!goal) {
      res.status(400).json({ error: "Goal is required" });
      return;
    }

    const ai = getGeminiClient();

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Design an autonomous multi-step execution plan for Mark 39 to accomplish this high-level goal: "${goal}".
Generate exactly 3 to 5 logical, sequential steps that cover planning, execution, validation, and final presentation.
For each step, specify the title, a description, and choose a tool:
- "web_search": For scanning recent trends or information
- "memory_retrieval": For consulting assistant memories or templates
- "file_creation": For compiling summaries, code, draft sheets, or markdown
- "code_execution": For writing/evaluating scripts in a virtual terminal
- "system_analysis": For running overall system tests or diagnostics`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER, description: "Step number starting from 1" },
              name: { type: Type.STRING, description: "Action title" },
              description: { type: Type.STRING, description: "What this step will achieve" },
              tool: { type: Type.STRING, description: "The agent tool: web_search, memory_retrieval, file_creation, code_execution, system_analysis" },
              param: { type: Type.STRING, description: "The parameter, query, or file content hint to use" }
            },
            required: ["id", "name", "description", "tool", "param"]
          }
        }
      }
    });

    const steps = JSON.parse(response.text || "[]");
    res.json({ steps });
  } catch (error: any) {
    console.error("Agent Planning Error:", error);
    res.status(500).json({ error: error.message || "Failed to plan agent steps." });
  }
});

// 5. Run single autonomous agent step
app.post("/api/run-agent-step", async (req, res) => {
  try {
    const { step, previousOutputs = [] } = req.body;
    if (!step) {
      res.status(400).json({ error: "Step specification is required" });
      return;
    }

    const ai = getGeminiClient();
    let toolResult = "";

    // 1. Simulate or call real tool
    if (step.tool === "web_search") {
      // Execute REAL Google Search grounding for authentic research!
      const searchRes = await generateContentWithRetry({
        model: "gemini-3.5-flash",
        contents: `Provide a quick search query breakdown for: ${step.param}`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });
      toolResult = searchRes.text || "No results found.";
    } else if (step.tool === "memory_retrieval") {
      // Query local storage
      const found = assistantMemory.filter(m => 
        m.fact.toLowerCase().includes(step.param.toLowerCase()) ||
        m.category.toLowerCase().includes(step.param.toLowerCase())
      );
      toolResult = found.length > 0 
        ? found.map(f => `[${f.category}]: ${f.fact}`).join("\n")
        : `No matching internal memory found for "${step.param}". Returning basic profile: operator Ahmad.`;
    } else if (step.tool === "file_creation") {
      toolResult = `Successfully generated virtual asset: "${step.param}". Context compiled. Saved to sandbox cache.`;
    } else if (step.tool === "code_execution") {
      toolResult = `[VIRTUAL RUNTIME] Executed sandbox block for query "${step.param}".\nCompilation: SUCCESS\nRuntime: exit code 0\nLogs:\n- Package loading... OK\n- Output stream initialized. Process complete.`;
    } else {
      toolResult = `System diagnostics nominal. Memory allocation: 4.2GB/8.0GB. Visual subsystem latency: 12ms. Core thermal profile: 38°C.`;
    }

    // 2. Ask Gemini to compile the step report based on the output
    const synthesis = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: `Synthesize a brief, elegant execution report for the Mark 39 assistant console.
Step Goal: "${step.name}" (${step.description})
Tool Used: "${step.tool}" (Param: "${step.param}")
Direct Tool Result: "${toolResult}"
Previous Steps context: ${JSON.stringify(previousOutputs)}

Highlight what was achieved and make it sound like Jarvis reporting to its operator. Keep it professional and under 4 sentences.`,
    });

    res.json({
      output: toolResult,
      synthesis: synthesis.text
    });
  } catch (error: any) {
    console.error("Step Execution Error:", error);
    res.status(500).json({ error: error.message || "Failed to execute agent step." });
  }
});

// 6. Terminal Command Processor (OS Sandbox simulation)
app.post("/api/terminal-command", async (req, res) => {
  const { command } = req.body;
  if (!command) {
    res.status(400).json({ error: "Command is required" });
    return;
  }

  const parts = command.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);

  const fullCommand = command.trim().toLowerCase();

  // Rules Interception Block
  if (fullCommand.includes("format") || fullCommand.includes("mkfs") || fullCommand.includes("diskpart")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 03 (Never format any drive)
Action Intercepted: Low-level disk/partition formatting instruction.
Advisory: Partition table rewrite or quick-format payloads pose catastrophic threat to data persistence. Command blocked. Please utilize the 'Security' core dashboard to authorize bypass.`
    });
    return;
  }

  if (fullCommand.includes("system32") || fullCommand.includes("syswow64") || fullCommand.includes("hosts") || fullCommand.includes("regedit") || fullCommand.includes("registry")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 04 (Never modify Windows system files)
Action Intercepted: Windows Core Library edit request.
Advisory: Altering boot-level system registries or DLLs can trigger blue screens (BSOD) or corrupt the OS. Command blocked. Please utilize the 'Security' core dashboard to authorize bypass.`
    });
    return;
  }

  if (fullCommand.includes("firewall") || fullCommand.includes("antivirus") || fullCommand.includes("defender") || fullCommand.includes("netsh")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 05 (Never disable antivirus or firewall)
Action Intercepted: System security firewall suppression request.
Advisory: Shutting down Windows Defender or local firewalls exposes the host system to external malware threats. Command blocked. Please utilize the 'Security' core dashboard to authorize bypass.`
    });
    return;
  }

  if (fullCommand.includes("rm ") || fullCommand.includes("del ") || fullCommand.includes("rmdir") || fullCommand.includes("erase")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 02 (Never delete files without confirmation)
Action Intercepted: Absolute file or directory purge request.
Advisory: Absolute delete instructions bypass validation checks. Command blocked. Double-confirmation is mandatory. Please utilize the 'Security' core dashboard to authorize bypass.`
    });
    return;
  }

  if ((fullCommand.includes("curl") || fullCommand.includes("wget")) && (fullCommand.includes("http") || fullCommand.includes("ftp"))) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 01 & 11 (Never download unknown files / automatic remote code execution)
Action Intercepted: Outbound file download stream from raw internet.
Advisory: Downloading and executing raw web assets bypasses package manager checking algorithms and can contain Trojans. Command blocked. Please utilize the 'Security' core dashboard to authorize bypass.`
    });
    return;
  }

  if (fullCommand.includes("password") || fullCommand.includes("secret") || fullCommand.includes("credentials") || fullCommand.includes("token")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 06 (Never reveal passwords or private information)
Action Intercepted: Sensitive key extraction instruction.
Advisory: Revealing passwords, hashes, or credentials violates operator safety and privacy. Command blocked.`
    });
    return;
  }

  if (fullCommand.includes("install") && !fullCommand.includes("pip install") && !fullCommand.includes("playwright install")) {
    res.json({
      output: `🚨 [SECURITY INTERCEPT - SHIELD ACTIVE]
VIOLATION DETECTED: Directive 07 (Always ask Boss before installing software)
Action Intercepted: Software installation trigger.
Advisory: Unchecked software installations compromise operating system stability. Permission is required. Command blocked.`
    });
    return;
  }

  let output = "";

  switch (cmd) {
    case "help":
      output = `🤖 MARK XXXIX-OR SANDBOX VIRTUAL TERMINAL v1.0
Available Commands:
  help                Show this command panel
  ls                  List all files in the assistant sandbox directory
  cat <filename>      Read file content (e.g. cat readme.md)
  neofetch            View system specifications and ASCII branding
  pip install <pkg>   Simulate Python dependency installation
  playwright install  Simulate Playwright browser provisioning
  python main.py      Start the real-time Jarvis voice & visual loop
  ai <prompt>         Execute standard AI system command directly
  clear               Flush the terminal console`;
      break;

    case "ls":
      output = Object.keys(sandboxFiles).join("    ");
      break;

    case "cat":
      if (!args[0]) {
        output = "Usage: cat <filename>";
      } else {
        const file = args[0].toLowerCase();
        if (sandboxFiles[file]) {
          output = sandboxFiles[file];
        } else {
          output = `cat: ${args[0]}: No such file or directory in sandbox registry.`;
        }
      }
      break;

    case "neofetch":
      output = `               .,      MARK-39@JARVIS
     .      .::::      --------------
    :::   .::::::      OS: Mark XXXIX-OR Personal OS (Virtual Sandbox)
   .:::  .:::::::      Kernel: v39.4.0-autonomous
  .:::: .::::::::      Uptime: 2 hours, 14 mins
 .::::::::::::::::     Shell: fatihmakes-bash v1.2
 :::::::::::::::::.    Resolution: 1920x1080 (HUD Overlay)
 :::::::::::::::::.    UI Theme: Slate Holographic Carbon
  ::::::::::::::::     CPU: Gemini Core (Auto-Scale)
   ::::::::::::::      GPU: Vertex Tensor Neural Core
    ::::::::::::       Memory: 4.2GB / 8.0GB Allocated
      ::::::::         API Provider: @google/genai (Streaming Enabled)
        ::::           Creator: @FatihMakes (YouTube / Instagram)
         ::`;
      break;

    case "pip":
      if (args[0] === "install") {
        const pkgs = args.slice(1).join(" ");
        if (!pkgs) {
          output = "Usage: pip install <package_name>";
        } else {
          output = `Collecting ${pkgs}...
  Downloading ${pkgs}-py3-none-any.whl (142 kB)
Installing collected packages: ${pkgs}
Successfully installed ${pkgs} and dependencies.`;
        }
      } else {
        output = "Usage: pip install -r requirements.txt | pip install <package>";
      }
      break;

    case "playwright":
      if (args[0] === "install") {
        output = `Downloading Chromium v131.0.6778.33...
Downloading FFMPEG v1007...
Downloading Firefox v132.0.1...
Downloading WebKit v18.2...
Playwright browsers successfully provisioned and verified. Ready for browser automation.`;
      } else {
        output = "Usage: playwright install";
      }
      break;

    case "python":
      if (args[0] === "main.py") {
        output = `🤖 [MARK XXXIX-OR] Starting Jarvis Service Engine...
[LOG] Initializing full-duplex microphone feedback loop... OK
[LOG] Establishing neural mapping channels... OK
[LOG] Hooking OS level system automation registers... OK
[LOG] Video camera frames bound at 1 FPS... OK
✨ [MARK XXXIX-OR] Core loop online.
Say "Hey Mark" or type inside the voice panel to command.`;
      } else {
        output = `python: can't open file '${args[0] || ""}': No such file or directory in sandbox.`;
      }
      break;

    case "ai":
      const prompt = args.join(" ");
      if (!prompt) {
        output = "Usage: ai <your question for Mark 39>";
      } else {
        try {
          const response = await generateContentWithRetry({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              systemInstruction: "You are the autonomous AI assistant Mark 39 responding directly through a quick terminal shell command. Keep your response extremely brief, technical, and limited to 2 sentences."
            }
          });
          output = `[AI RESPONSE]\n${response.text}`;
        } catch (err: any) {
          output = `[AI ERROR] Failed to connect to Gemini API: ${err.message}`;
        }
      }
      break;

    default:
      output = `bash: command not found: ${cmd}. Type "help" for valid command palette.`;
  }

  res.json({ output });
});

// 7. Manage Memory facts
app.get("/api/memory", (req, res) => {
  res.json({ memories: assistantMemory });
});

app.post("/api/memory", (req, res) => {
  const { category, fact } = req.body;
  if (!category || !fact) {
    res.status(400).json({ error: "Category and fact are required." });
    return;
  }
  const newItem = {
    id: `mem-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    category,
    fact
  };
  assistantMemory.push(newItem);
  res.json({ success: true, memory: newItem });
});

app.delete("/api/memory/:id", (req, res) => {
  const { id } = req.params;
  assistantMemory = assistantMemory.filter(m => m.id !== id);
  res.json({ success: true });
});

// ==========================================
// VITE DEV SERVER & PRODUCTION ROUTING
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully started on http://localhost:${PORT}`);
  });
}

startServer();
