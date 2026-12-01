"use client";
import { useEffect } from "react";
import { useApp } from "@/lib/store";
import { AmbientBackground } from "@/components/glass/AmbientBackground";
import { Header } from "@/components/layout/Header";
import { GlassNavigation } from "@/components/layout/GlassNavigation";
import { GlassBottomNav } from "@/components/layout/GlassBottomNav";
import { FloatingAction } from "@/components/layout/FloatingAction";
import { Toast } from "@/components/layout/Toast";
import { TaskComposer } from "@/components/composer/TaskComposer";
import { HomeView } from "@/components/views/HomeView";
import { AgentsView } from "@/components/views/AgentsView";
import { JobsView } from "@/components/views/JobsView";
import { SettingsView } from "@/components/views/SettingsView";
import { JobDetailView } from "@/components/views/JobDetailView";

const VIEWS = { home: HomeView, agents: AgentsView, jobs: JobsView, settings: SettingsView, job: JobDetailView };

export default function Page() {
  const { view, setComposerOpen } = useApp();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); setComposerOpen(true); } };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [setComposerOpen]);
  const View = VIEWS[view];
  return (
    <>
      <AmbientBackground />
      <div className="relative z-10 flex h-full flex-col">
        <Header />
        <div className="flex min-h-0 flex-1 gap-5">
          <GlassNavigation />
          <main key={view} className="flex-1 overflow-y-auto px-[18px] pb-[110px] pt-1 [scrollbar-width:none] md:px-7 md:pb-10"><View /></main>
        </div>
      </div>
      <GlassBottomNav /><FloatingAction /><TaskComposer /><Toast />
    </>
  );
}
