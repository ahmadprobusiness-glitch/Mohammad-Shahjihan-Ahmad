export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  isVoice?: boolean;
  sources?: {
    title: string;
    uri: string;
  }[];
}

export interface AgentStep {
  id: number;
  name: string;
  description: string;
  tool: "web_search" | "memory_retrieval" | "file_creation" | "code_execution" | "system_analysis" | string;
  param: string;
  status: "pending" | "running" | "completed" | "failed";
  output?: string;
  synthesis?: string;
}

export interface MemoryItem {
  id: string;
  category: string;
  fact: string;
}

export interface TerminalLine {
  type: "input" | "output" | "system";
  text: string;
}
