"use client";

import { AppShell, Button, Card, SectionTitle, ThemeToggle } from "@/components/ui";
import { useTheme, useToast } from "@/components/providers";
import { Check, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { BRIEFS_STORAGE_KEY } from "@/lib/briefs";

function SettingsContent() {
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const [clearOpen, setClearOpen] = useState(false);
  const clearLocalData = () => {
    window.localStorage.removeItem(BRIEFS_STORAGE_KEY);
    window.localStorage.removeItem("briefready-theme");
    window.sessionStorage.clear();
    window.dispatchEvent(new Event("briefready-briefs-change"));
    setClearOpen(false);
    setTheme("light");
    toast("Local data cleared.");
  };
  return <>
    <SectionTitle eyebrow="Preferences" title="Settings" description="Make BriefReady feel right for the way you work." />
    <div className="grid max-w-4xl gap-6">
      <Card>
        <div className="mb-5 flex items-start justify-between"><div><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow/20 text-amber-900 dark:text-yellow"><Sun size={18} /></span><h2 className="font-bold text-main">Appearance</h2></div><p className="mt-2 text-sm text-muted">Choose the display that works best for you.</p></div><ThemeToggle /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["light", "dark"] as const).map((option) => <button key={option} onClick={() => { setTheme(option); toast(`${option === "light" ? "Light" : "Dark"} mode selected.`); }} className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${theme === option ? "border-yellow bg-yellow/10 ring-1 ring-yellow" : "border-line hover:bg-[var(--surface-soft)]"}`}><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${option === "light" ? "bg-white text-amber-700 shadow-sm" : "bg-[#101b30] text-yellow"}`}>{option === "light" ? <Sun size={18} /> : <Moon size={18} />}</span><span className="flex-1"><span className="block text-sm font-semibold capitalize text-main">{option} mode</span><span className="text-xs text-muted">{option === "light" ? "Bright and clear" : "Easy on the eyes"}</span></span>{theme === option && <Check size={17} className="text-emerald-600" />}</button>)}
        </div>
      </Card>
      <Card>
        <div className="mb-4"><h2 className="font-bold text-main">Privacy and local data</h2><p className="mt-1 text-sm leading-6 text-muted">Saved briefs are stored only in this browser. Client requests are sent to the configured Gemini API for analysis and are not written to a BriefReady database.</p></div>
        <Button variant="secondary" onClick={() => setClearOpen(true)} className="!border-red-300 !text-red-700 dark:!border-red-900 dark:!text-red-300">Clear local data</Button>
      </Card>
    </div>
    {clearOpen && <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-labelledby="clear-title"><div className="surface w-full max-w-md rounded-2xl border border-line p-6 soft-shadow"><h2 id="clear-title" className="text-lg font-bold text-main">Clear local data?</h2><p className="mt-2 text-sm leading-6 text-muted">This removes saved briefs and session analysis data from this browser. It cannot be undone.</p><div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => setClearOpen(false)}>Cancel</Button><Button onClick={clearLocalData} className="!bg-red-600 !text-white">Clear data</Button></div></div></div>}
  </>;
}
export default function SettingsPage() {
  return <AppShell><SettingsContent /></AppShell>;
}
