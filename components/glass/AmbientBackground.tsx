"use client";
import { useApp } from "@/lib/store";
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";
/** Ambient lights react to app state: idle → selected → running → done. */
export function AmbientBackground() {
  const { ambient, prefs } = useApp();
  if (!prefs.motion) return null;
  const o = ambient === "running" ? "opacity-[.42]" : ambient === "selected" ? "opacity-40" : "opacity-[.28]";
  const dur = ambient === "running" ? "[animation-duration:9s]" : "";
  const base = `absolute rounded-full blur-[90px] transition-all duration-[1500ms] animate-drift ${dur}`;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <i className={`${base} ${o} -left-[20vmax] -top-[20vmax] h-[60vmax] w-[60vmax] bg-[#3a4bd6]`} />
      <i className={`${base} ${o} -right-[18vmax] top-[20vh] h-[50vmax] w-[50vmax] bg-[#6a2fd0] [animation-delay:-9s]`} />
      <i className={`${base} -bottom-[22vmax] left-[15vw] h-[40vmax] w-[40vmax] [animation-delay:-17s] ${ambient === "done" ? "bg-[#1fbf86] opacity-40" : "bg-[#1a8fb0] opacity-20"}`} />
      <div className="absolute inset-0 opacity-[.07]" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
