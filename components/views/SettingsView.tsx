"use client";
import { Github } from "lucide-react";
import { useApp } from "@/lib/store";
import { LiquidGlass } from "../glass/LiquidGlass";
import { GlassButton } from "../glass/GlassButton";
import { PageTitle } from "./Section";
export function SettingsView() {
  const { prefs, setPref, github, logoutGithub } = useApp();
  const T = [["motion", "Ambient background motion"], ["blur", "Glass blur effects"]] as const;
  return <div className="mx-auto max-w-[640px] animate-rise"><PageTitle title="Settings" />
    <div className="grid gap-3">
      <LiquidGlass className="flex items-center justify-between !rounded-[22px] px-5 py-4"><div><span className="block">GitHub</span><span className="text-sm text-tx2">{github.authenticated ? `Connected as @${github.user?.login}` : "Not connected"}</span></div>{github.authenticated ? <GlassButton onClick={logoutGithub}>Disconnect</GlassButton> : <GlassButton variant="primary" onClick={() => { window.location.href = "/api/auth/github/start"; }}><Github className="h-4 w-4" />Connect</GlassButton>}</LiquidGlass>
      {T.map(([k, label]) => <LiquidGlass key={k} className="flex items-center justify-between !rounded-[22px] px-5 py-4"><span>{label}</span><button role="switch" aria-checked={prefs[k]} aria-label={label} onClick={() => setPref(k, !prefs[k])} className={`relative h-8 w-[52px] rounded-2xl transition ${prefs[k] ? "bg-gradient-to-br from-ac to-ac2" : "bg-white/15"}`}><span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all duration-300 ease-spring ${prefs[k] ? "left-6" : "left-1"}`} /></button></LiquidGlass>)}
      <LiquidGlass className="flex justify-between !rounded-[22px] px-5 py-4"><span>Version</span><span className="text-sm text-tx2">Phase 1 · GitHub foundation</span></LiquidGlass>
    </div></div>;
}
