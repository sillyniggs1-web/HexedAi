import { AGENTS } from "@/lib/agents";
import { mergeAgentDefinition } from "@/lib/agent-adapters";

export async function GET() {
  return Response.json({ agents: AGENTS.map(mergeAgentDefinition) });
}
