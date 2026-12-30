"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, ArrowUpRight, BarChart3, Clock3, FileCheck2, FilePlus2,
  FileText, MoreHorizontal, Plus, Search, Sparkles, TrendingUp,
} from "lucide-react";
import { AppShell, Button, Card, SectionTitle } from "@/components/ui";
import { templates } from "@/lib/data";
import { readSavedBriefs, type SavedBrief } from "@/lib/briefs";

const BRIEFS_EVENT = "briefready-briefs-change";
function subscribeBriefs(callback: () => void) {
  window.addEventListener(BRIEFS_EVENT, callback);
  return () => window.removeEventListener(BRIEFS_EVENT, callback);
}
function getBriefsSnapshot() {
  return JSON.stringify(readSavedBriefs());
}
function getServerBriefsSnapshot() {
  return "[]";
}

const statusClass: Record<SavedBrief["status"], string> = {
  Ready: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  "In review": "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  Draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function DashboardContent() {
  const [filter, setFilter] = useState("");
  const snapshot = useSyncExternalStore(subscribeBriefs, getBriefsSnapshot, getServerBriefsSnapshot);
  const briefs = useMemo(() => snapshot === "[]" ? [] : readSavedBriefs(), [snapshot]);
  const router = useRouter();
  const filtered = briefs.filter((brief) => brief.title.toLowerCase().includes(filter.toLowerCase()));
  const readyCount = briefs.filter((brief) => brief.status === "Ready").length;
  const draftCount = briefs.filter((brief) => brief.status === "Draft").length;
  const verificationPercentages = briefs.map((brief) => {
    const verification = brief.analysis.verification;
    return verification.totalCandidates ? Math.round((verification.verified / verification.totalCandidates) * 100) : 0;
  });
  const clarityScore = verificationPercentages.length
    ? Math.round(verificationPercentages.reduce((sum, value) => sum + value, 0) / verificationPercentages.length)
    : 0;
  const launch = (text: string) => {
    window.sessionStorage.setItem("briefready-draft", text);
    window.dispatchEvent(new Event("briefready-draft-change"));
    router.push("/workspace");
  };
  return <>
    <SectionTitle eyebrow="Your workspace" title="Good morning" description="Here’s your workspace at a glance. Ready to make your next project clearer?" action={<Button href="/workspace"><Plus size={16} /> New Analysis</Button>} />
    <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: "Total briefs", value: String(briefs.length).padStart(2, "0"), note: "Saved in this browser", icon: FileText, tone: "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300" },
        { label: "Completed briefs", value: String(readyCount).padStart(2, "0"), note: "Ready to share", icon: FileCheck2, tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" },
        { label: "Draft briefs", value: String(draftCount).padStart(2, "0"), note: "Still taking shape", icon: FilePlus2, tone: "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" },
        { label: "Verification average", value: `${clarityScore}%`, note: "Across saved analyses", icon: TrendingUp, tone: "bg-yellow/30 text-amber-800 dark:bg-yellow/15 dark:text-yellow" },
      ].map(({ label, value, note, icon: Icon, tone }) => <Card key={label} className="p-5"><div className="flex items-start justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={19} /></span><MoreHorizontal size={17} className="text-muted" /></div><p className="mt-5 text-2xl font-bold tracking-tight text-main">{value}</p><p className="mt-1 text-sm font-semibold text-main">{label}</p><p className="mt-1 text-xs text-muted">{note}</p></Card>)}
    </div>
    <div className="grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
      <Card className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-5 md:px-6"><div><h2 className="font-bold text-main">Recent briefs</h2><p className="mt-1 text-xs text-muted">Your latest project conversations</p></div><div className="flex items-center gap-2"><label className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter briefs" aria-label="Filter briefs" className="h-9 w-36 rounded-lg border border-line bg-[var(--surface)] pl-9 pr-2 text-xs text-main outline-none focus:border-yellow" /></label><Button href="/results" variant="secondary" className="min-h-9 px-3 text-xs">View all</Button></div></div>
        <div className="divide-y divide-[var(--line)]">
          {filtered.map((brief) => <button key={brief.id} onClick={() => { window.sessionStorage.setItem("briefready-analysis", JSON.stringify(brief.analysis)); window.sessionStorage.setItem("briefready-saved-id", brief.id); window.dispatchEvent(new Event("briefready-analysis-change")); router.push("/results"); }} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-[var(--surface-soft)] md:px-6"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-muted"><FileText size={18} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-main">{brief.title}</span><span className="mt-1 block text-xs text-muted">Saved analysis <span className="mx-1.5">·</span>{new Date(brief.updatedAt).toLocaleDateString()}</span></span><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass[brief.status]}`}>{brief.status}</span><ArrowUpRight size={16} className="ml-1 text-muted" /></button>)}
          {briefs.length === 0 && <div className="px-6 py-10 text-center"><p className="text-sm font-semibold text-main">Your saved briefs will appear here</p><p className="mt-1 text-xs text-muted">Analyse a project request, then choose Save brief.</p><Button href="/workspace" className="mt-4">Start an analysis</Button></div>}
          {briefs.length > 0 && filtered.length === 0 && <div className="px-6 py-10 text-center text-sm text-muted">No briefs match “{filter}”. Try another search.</div>}
        </div>
        <div className="border-t border-line px-5 py-3 text-center md:px-6"><button onClick={() => router.push("/briefs")} className="text-xs font-semibold text-muted hover:text-main">View My Briefs <ArrowRight size={13} className="ml-1 inline" /></button></div>
      </Card>
      <div className="space-y-6">
        <Card id="templates">
          <div className="mb-4 flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow/20 text-amber-800 dark:text-yellow"><Sparkles size={16} /></span><div><h2 className="text-sm font-bold text-main">Quick start</h2><p className="text-xs text-muted">Try a sample request</p></div></div>
          <div className="space-y-2">{templates.slice(0, 3).map((template) => <button key={template.title} onClick={() => launch(template.text)} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:border-yellow hover:bg-[var(--surface-soft)]"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--surface-soft)] text-muted"><FileText size={17} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-main">{template.title}</span><span className="mt-0.5 block text-[10px] text-muted">{template.category}</span></span><ArrowRight size={15} className="text-muted" /></button>)}</div>
        </Card>
        <Card className="bg-[#101b30] text-white">
          <div className="mb-4 flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow text-navy"><BarChart3 size={18} /></span><span className="text-[10px] font-bold uppercase tracking-wider text-yellow">A quick tip</span></div>
          <h3 className="font-semibold">Ask before you assume.</h3><p className="mt-2 text-xs leading-5 text-slate-300">A single precise clarification now can save hours of rework later.</p><div className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-400"><Clock3 size={12} />A little clarity goes a long way</div>
        </Card>
      </div>
    </div>
  </>;
}

export default function DashboardPage() {
  return <AppShell><DashboardContent /></AppShell>;
}
