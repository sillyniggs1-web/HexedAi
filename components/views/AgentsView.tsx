import { AgentSelector } from "../agents/AgentSelector";
import { PageTitle } from "./Section";
export function AgentsView() {
  return <div className="mx-auto max-w-[980px] animate-rise"><PageTitle title="Agents" sub="Choose who works on your next task." /><AgentSelector layout="grid" /></div>;
}
