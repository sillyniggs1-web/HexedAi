"use client";
import { GlassSelect } from "../glass/GlassSelect";
import { useApp } from "@/lib/store";
export function ProjectSelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { repos, reposLoading, github } = useApp();
  const options = repos.map((r) => r.full_name);
  if (!github.authenticated) return <div className="mt-4 rounded-[20px] border border-white/10 bg-white/5 px-4 py-4 text-sm text-tx2">Connect GitHub to choose a repository.</div>;
  return <GlassSelect label="GitHub Repository" value={value || (reposLoading ? "Loading repositories…" : "Select repository")} options={options.length ? options : ["No repositories found"]} onChange={onChange} />;
}
