export type AgentDefinition = {
  id: string;
  name: string;
  description: string;
  command: string;
  available: boolean;
  c1: string;
  c2: string;
};

// FCC 6.19.65 exposes these launchers as separate entry points. The adapter
// layer deliberately keeps native CLI details out of the UI and job service.
export const AGENTS: AgentDefinition[] = [
  { id: "claude", name: "Claude Code", description: "Anthropic Claude Code through Free Claude Code.", command: "fcc-claude", available: true, c1: "#ff9d6b", c2: "#c25cff" },
  { id: "codex", name: "Codex", description: "OpenAI Codex through Free Claude Code.", command: "fcc-codex", available: false, c1: "#5fe3b0", c2: "#2a9fd8" },
  { id: "opencode", name: "OpenCode", description: "OpenCode through Free Claude Code.", command: "fcc-opencode", available: false, c1: "#7c8cff", c2: "#b07cff" },
  { id: "pi", name: "Pi", description: "Pi through Free Claude Code.", command: "fcc-pi", available: false, c1: "#ff7aa8", c2: "#ff9d6b" },
  { id: "cline", name: "Cline", description: "Cline through Free Claude Code.", command: "fcc-cline", available: false, c1: "#3ad0ff", c2: "#5a6bff" },
  { id: "hermes", name: "Hermes", description: "Hermes through Free Claude Code.", command: "fcc-hermes", available: false, c1: "#ffd36b", c2: "#ff7a5c" },
  { id: "aider", name: "Aider", description: "Aider through Free Claude Code.", command: "fcc-aider", available: false, c1: "#a6e86b", c2: "#2fb4a0" },
];
