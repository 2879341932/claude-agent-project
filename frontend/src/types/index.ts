export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  timestamp: number;
  toolName?: string;
  toolInput?: any;
}

export interface SSEMessage {
  type: 'init' | 'session' | 'text' | 'tool_use' | 'tool_result' | 'result' | 'done' | 'error';
  content?: string;
  sessionId?: string;
  toolName?: string;
  toolInput?: any;
  message?: string;
  usage?: any;
}
