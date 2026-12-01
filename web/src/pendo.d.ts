// Pendo agent analytics. The Pendo agent is loaded by its install snippet, so
// `window.pendo` may be missing (for example when the snippet isn't installed).
type PendoAgentEventType = "prompt" | "agent_response" | "user_reaction";

interface PendoAgentEventMetadata {
  agentId: string;
  conversationId: string;
  messageId: string;
  content: string;
  modelUsed?: string;
  suggestedPrompt?: boolean;
  toolsUsed?: string[];
  fileUploaded?: boolean;
}

interface Window {
  pendo?: {
    trackAgent?: (eventType: PendoAgentEventType, metadata: PendoAgentEventMetadata) => void;
  };
}
