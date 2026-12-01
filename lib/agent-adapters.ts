import type { AgentDefinition } from "./agents";

export type AdapterExecutionStatus = "verified" | "registered";

export interface AgentAdapter {
  id: string;
  command: string;
  executionStatus: AdapterExecutionStatus;
  nativeBinary: string;
  installHint: string;
  /** Build native CLI arguments without allowing the task to become a shell command. */
  buildArgs(task: string): string[];
}

const adapters: Record<string, AgentAdapter> = {
  claude: {
    id: "claude",
    command: "fcc-claude",
    executionStatus: "verified",
    nativeBinary: "claude",
    installHint: "npm install --global @anthropic-ai/claude-code",
    buildArgs: (task) => ["-p", task, "--dangerously-skip-permissions"],
  },
  codex: {
    id: "codex",
    command: "fcc-codex",
    executionStatus: "registered",
    nativeBinary: "codex",
    installHint: "npm install -g @openai/codex",
    buildArgs: () => [],
  },
  pi: {
    id: "pi",
    command: "fcc-pi",
    executionStatus: "registered",
    nativeBinary: "pi",
    installHint: "curl -fsSL https://pi.dev/install.sh | sh",
    buildArgs: () => [],
  },
  opencode: {
    id: "opencode",
    command: "fcc-opencode",
    executionStatus: "registered",
    nativeBinary: "opencode",
    installHint: "Install or upgrade OpenCode 2 using the official OpenCode installer.",
    buildArgs: () => [],
  },
  cline: {
    id: "cline",
    command: "fcc-cline",
    executionStatus: "registered",
    nativeBinary: "cline",
    installHint: "Install Cline from the official Cline installation instructions.",
    buildArgs: () => [],
  },
  hermes: {
    id: "hermes",
    command: "fcc-hermes",
    executionStatus: "registered",
    nativeBinary: "hermes",
    installHint: "Install Hermes Agent from the official Hermes Agent installation instructions.",
    buildArgs: () => [],
  },
  aider: {
    id: "aider",
    command: "fcc-aider",
    executionStatus: "registered",
    nativeBinary: "aider",
    installHint: "Install Aider from the official Aider installation instructions.",
    buildArgs: () => [],
  },
};

export function getAgentAdapter(id: string): AgentAdapter | undefined {
  return adapters[id];
}

export function getAgentAdapters(): AgentAdapter[] {
  return Object.values(adapters);
}

export function mergeAgentDefinition(agent: AgentDefinition): AgentDefinition & {
  executionStatus: AdapterExecutionStatus;
  nativeBinary: string;
  installHint: string;
} {
  const adapter = getAgentAdapter(agent.id);
  return {
    ...agent,
    available: adapter?.executionStatus === "verified",
    executionStatus: adapter?.executionStatus ?? "registered",
    nativeBinary: adapter?.nativeBinary ?? agent.command,
    installHint: adapter?.installHint ?? "Native agent installation is not configured.",
  };
}
