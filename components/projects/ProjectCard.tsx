import { Folder } from "lucide-react";
import { LiquidGlass } from "../glass/LiquidGlass";
export function ProjectCard({ name, tasks, className = "" }: { name: string; tasks: number; className?: string }) {
  const [org, repo] = name.split("/");
  return (
    <LiquidGlass className={`flex items-center gap-3.5 px-5 py-4 ${className}`}>
      <span className="grid h-[42px] w-[42px] place-items-center rounded-[15px] bg-white/10"><Folder className="h-5 w-5" strokeWidth={1.6} /></span>
      <div><b className="font-semibold">{repo}</b><div className="text-[13px] text-tx2">{org} · {tasks} tasks</div></div>
    </LiquidGlass>
  );
}
