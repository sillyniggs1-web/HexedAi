import { Home, Hexagon, CheckSquare, Settings } from "lucide-react";
import type { View } from "@/lib/types";
export const NAV: { v: View; label: string; Icon: typeof Home }[] = [
  { v: "home", label: "Home", Icon: Home }, { v: "agents", label: "Agents", Icon: Hexagon },
  { v: "jobs", label: "Jobs", Icon: CheckSquare }, { v: "settings", label: "Settings", Icon: Settings },
];
export const isActive = (cur: View, v: View) => cur === v || (v === "jobs" && cur === "job");
