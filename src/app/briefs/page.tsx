"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AppShell, Button, Card, SectionTitle } from "@/components/ui";
import { useToast } from "@/components/providers";
import { deleteSavedBrief, readSavedBriefs, upsertSavedBrief, type BriefStatus, type SavedBrief } from "@/lib/briefs";

const BRIEFS_EVENT = "briefready-briefs-change";
function subscribe(callback: () => void) {
  window.addEventListener(BRIEFS_EVENT, callback);
  return () => window.removeEventListener(BRIEFS_EVENT, callback);
}
function getSnapshot() {
  return JSON.stringify(readSavedBriefs());
}
function getServerSnapshot() {
  return "[]";
}

export default function BriefsPage() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const briefs = useMemo(() => snapshot === "[]" ? [] : readSavedBriefs(), [snapshot]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"All" | BriefStatus>("All");
  const [deleteTarget, setDeleteTarget] = useState<SavedBrief | null>(null);
  const [renaming, setRenaming] = useState<SavedBrief | null>(null);
  const [name, setName] = useState("");
  const router = useRouter();
  const toast = useToast();

  const filtered = briefs.filter((brief) =>
    (status === "All" || brief.status === status) &&
    brief.title.toLowerCase().includes(search.toLowerCase()),
  );

  const openBrief = (brief: SavedBrief) => {
    window.sessionStorage.setItem("briefready-analysis", JSON.stringify(brief.analysis));
    window.sessionStorage.setItem("briefready-saved-id", brief.id);
    window.sessionStorage.setItem("briefready-editable-brief", brief.editableBrief);
    window.dispatchEvent(new Event("briefready-analysis-change"));
    router.push("/results");
  };

  const rename = () => {
    if (!renaming || !name.trim()) return toast("Enter a project name.", "error");
    upsertSavedBrief({ ...renaming, title: name.trim(), updatedAt: new Date().toISOString() });
    setRenaming(null);
    toast("Brief renamed.");
  };

  return <AppShell>
    <SectionTitle eyebrow="My briefs" title="Saved project briefs" description="Your briefs are stored only in this browser. They are not synchronised across devices." action={<Button href="/workspace"><span aria-hidden="true">+</span> New analysis</Button>} />
    <Card className="mb-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex-1"><span className="sr-only">Search briefs</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by project name" className="h-11 w-full rounded-xl border border-line bg-[var(--surface-soft)] px-3.5 text-sm text-main outline-none focus:border-yellow" /></label>
        <label><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => setStatus(event.target.value as "All" | BriefStatus)} className="h-11 w-full rounded-xl border border-line bg-[var(--surface)] px-3.5 text-sm text-main outline-none focus:border-yellow sm:w-44"><option>All</option><option>Ready</option><option>In review</option><option>Draft</option></select></label>
      </div>
    </Card>

    {filtered.length === 0 ? <Card className="py-12 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-yellow/20 text-amber-900 dark:text-yellow">BR</div><h2 className="mt-4 font-bold text-main">{briefs.length ? "No briefs match your filters" : "No saved briefs yet"}</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{briefs.length ? "Try another name or status." : "Analyse a project request, review the result, and save it to build your brief library."}</p>{!briefs.length && <Button href="/workspace" className="mt-5">Start an analysis</Button>}</Card> :
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((brief) => <Card key={brief.id} className="p-0">
        <button onClick={() => openBrief(brief)} className="block w-full p-5 text-left"><p className="truncate text-base font-bold text-main">{brief.title}</p><p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{brief.originalRequest}</p><div className="mt-4 flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${brief.status === "Ready" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" : brief.status === "Draft" ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"}`}>{brief.status}</span><span className="text-[11px] text-muted">Updated {new Date(brief.updatedAt).toLocaleDateString()}</span></div></button>
        <div className="flex border-t border-line"><button onClick={() => openBrief(brief)} className="flex-1 px-4 py-3 text-xs font-semibold text-main hover:bg-[var(--surface-soft)]">Open</button><button onClick={() => { setRenaming(brief); setName(brief.title); }} className="flex-1 border-l border-line px-4 py-3 text-xs font-semibold text-muted hover:bg-[var(--surface-soft)] hover:text-main">Rename</button><button onClick={() => setDeleteTarget(brief)} className="flex-1 border-l border-line px-4 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">Delete</button></div>
      </Card>)}</div>}

    {renaming && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="rename-title"><div className="surface w-full max-w-md rounded-2xl border border-line p-6 soft-shadow"><h2 id="rename-title" className="text-lg font-bold text-main">Rename brief</h2><label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-muted">Project name</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") rename(); }} className="h-11 w-full rounded-xl border border-line bg-[var(--surface-soft)] px-3.5 text-sm text-main outline-none focus:border-yellow" /></label><div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setRenaming(null)}>Cancel</Button><Button onClick={rename}>Save name</Button></div></div></div>}
    {deleteTarget && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-title"><div className="surface w-full max-w-md rounded-2xl border border-line p-6 soft-shadow"><h2 id="delete-title" className="text-lg font-bold text-main">Delete “{deleteTarget.title}”?</h2><p className="mt-2 text-sm leading-6 text-muted">This removes the saved brief from this browser. This action cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button onClick={() => { deleteSavedBrief(deleteTarget.id); setDeleteTarget(null); toast("Brief deleted."); }} className="!bg-red-600 !text-white">Delete brief</Button></div></div></div>}
  </AppShell>;
}
