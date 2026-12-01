import { Check, Circle, Loader2, X } from "lucide-react";
import type { Status } from "@/lib/types";
const M: Record<Status, readonly [string, string]> = {
  queued: ["Queued", "text-tx2 bg-white/10"], starting: ["Starting", "text-[#aab4ff] bg-ac/15"], running: ["Running", "text-[#aab4ff] bg-ac/15"], testing: ["Testing", "text-[#aab4ff] bg-ac/15"], completed: ["Completed", "text-ok bg-ok/10"], failed: ["Failed", "text-bad bg-bad/10"], cancelled: ["Cancelled", "text-tx2 bg-white/10"],
};
export function JobStatus({ status }: { status: Status }) {
  const icon = status === "completed" ? <Check className="h-3.5 w-3.5" /> : status === "failed" || status === "cancelled" ? <X className="h-3.5 w-3.5" /> : status === "queued" ? <Circle className="h-2.5 w-2.5" /> : <Loader2 className="h-3.5 w-3.5 animate-spin" />;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] ${M[status][1]}`}>{icon}{M[status][0]}</span>;
}
