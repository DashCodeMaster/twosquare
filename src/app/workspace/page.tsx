"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight, CheckCircle2, ClipboardPaste, FileText, Info, LoaderCircle,
  RotateCcw, Sparkles, TriangleAlert,
} from "lucide-react";
import { AppShell, Button, Card, SectionTitle } from "@/components/ui";
import { examples } from "@/lib/data";
import { useToast } from "@/components/providers";
import { AnalysisResponseSchema } from "@/lib/schema";

const MIN_REQUEST_LENGTH = 20;
const MAX_REQUEST_LENGTH = 30_000;
const DRAFT_EVENT = "briefready-draft-change";

function subscribeDraft(callback: () => void) {
  window.addEventListener(DRAFT_EVENT, callback);
  return () => window.removeEventListener(DRAFT_EVENT, callback);
}

function getDraftSnapshot() {
  return window.sessionStorage.getItem("briefready-draft") ?? "";
}

function getServerDraftSnapshot() {
  return "";
}

function WorkspaceContent() {
  const draft = useSyncExternalStore(subscribeDraft, getDraftSnapshot, getServerDraftSnapshot);
  const [request, setRequest] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; retryable: boolean } | null>(null);
  const toast = useToast();
  const router = useRouter();
  const visibleRequest = request ?? draft;

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) return toast("Your clipboard is empty.", "error");
      setRequest(visibleRequest ? `${visibleRequest}\n${text}` : text);
      setError(null);
      toast("Pasted from clipboard.");
    } catch {
      toast("Clipboard access isn’t available here. Paste directly into the text box.", "error");
    }
  };
  const analyse = async () => {
    const originalRequest = visibleRequest;
    if (originalRequest.trim().length < MIN_REQUEST_LENGTH) {
      setError({ message: `Add at least ${MIN_REQUEST_LENGTH} characters so there is enough project context to review.`, retryable: false });
      return;
    }
    if (originalRequest.length > MAX_REQUEST_LENGTH) {
      setError({ message: `Requests must be ${MAX_REQUEST_LENGTH.toLocaleString()} characters or fewer. Please shorten it and try again.`, retryable: false });
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: originalRequest }),
        signal: AbortSignal.timeout(65_000),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error("The server returned a response we couldn’t read. Please retry.");
      }

      if (!response.ok) {
        const apiError = payload && typeof payload === "object" && "error" in payload ? payload.error : null;
        const message = apiError && typeof apiError === "object" && "message" in apiError && typeof apiError.message === "string"
          ? apiError.message
          : "The analysis could not be completed. Please retry.";
        const retryable = Boolean(apiError && typeof apiError === "object" && "retryable" in apiError && apiError.retryable === true);
        setError({ message, retryable });
        return;
      }

      const decoded = payload && typeof payload === "object" && "analysis" in payload ? payload.analysis : null;
      const parsed = AnalysisResponseSchema.safeParse(decoded);
      if (!parsed.success) {
        setError({ message: "The analysis response was incomplete. Please retry the request.", retryable: true });
        return;
      }

      window.sessionStorage.setItem("briefready-analysis", JSON.stringify(parsed.data));
      window.sessionStorage.setItem("briefready-request", originalRequest);
      window.dispatchEvent(new Event("briefready-analysis-change"));
      window.sessionStorage.removeItem("briefready-draft");
      window.dispatchEvent(new Event(DRAFT_EVENT));
      toast("Your Gemini analysis is ready.");
      router.push("/results");
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "TimeoutError") {
        setError({ message: "The request timed out. Please retry, or try a shorter client message.", retryable: true });
      } else {
        setError({
          message: caught instanceof Error ? caught.message : "The analysis could not be completed. Check your connection and retry.",
          retryable: true,
        });
      }
    } finally {
      setLoading(false);
    }
  };
  return <>
    <SectionTitle eyebrow="New analysis" title="Let’s understand your project." description="Paste the message you received. We’ll organize it into a clear starting point you can review." />
    <div className="mx-auto max-w-[920px]">
      <Card className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 md:px-7"><div className="flex items-center gap-2 text-sm font-semibold text-main"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow/25 text-amber-900 dark:text-yellow"><FileText size={17} /></span>Client’s original message</div>        <div className="flex items-center gap-1"><button onClick={paste} className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted hover:bg-[var(--surface-soft)] hover:text-main"><ClipboardPaste size={14} />Paste</button><button onClick={() => { setRequest(""); window.sessionStorage.removeItem("briefready-draft"); window.dispatchEvent(new Event(DRAFT_EVENT)); setError(null); toast("Request cleared."); }} disabled={!visibleRequest} className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted hover:bg-[var(--surface-soft)] hover:text-main disabled:opacity-40"><RotateCcw size={14} />Clear</button></div></div>
        <div className="p-5 md:p-7">
          <label htmlFor="client-request" className="sr-only">Paste the client project request</label>
          <textarea id="client-request" value={visibleRequest} onChange={(e) => { setRequest(e.target.value); setError(null); }} maxLength={MAX_REQUEST_LENGTH + 1} placeholder="Paste the client’s project request here. Don’t worry if it’s rough or incomplete—we’ll help you find the questions to ask." className="min-h-[270px] w-full resize-y rounded-xl border border-line bg-[var(--surface-soft)] p-4 text-sm leading-7 text-main outline-none transition placeholder:text-muted focus:border-yellow focus:ring-2 focus:ring-yellow/20 md:min-h-[320px] md:p-5" />
          <div className="mt-2 flex items-center justify-between"><span className="text-[11px] text-muted">Sent to Gemini only when you choose Analyse; not saved to a database.</span><span className={`text-xs ${visibleRequest.length > MAX_REQUEST_LENGTH ? "text-red-600" : "text-muted"}`}>{visibleRequest.length.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()} characters</span></div>
          <div className="mt-6 rounded-xl border border-line bg-[var(--surface-soft)] p-4"><div className="flex gap-3"><Info size={17} className="mt-0.5 shrink-0 text-muted" /><p className="text-xs leading-5 text-muted"><strong className="text-main">Evidence-first analysis:</strong> Gemini proposes requirements, then BriefReady checks every supporting quote against your original message before marking it confirmed.</p></div></div>
          {error && <div role="alert" className="mt-4 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200"><TriangleAlert size={17} className="mt-0.5 shrink-0" /><div className="flex-1"><p className="font-semibold">{error.message}</p>{error.retryable && <button onClick={analyse} disabled={loading} className="mt-2 text-xs font-bold underline underline-offset-2 disabled:opacity-50">Retry analysis</button>}</div></div>}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3"><Button onClick={analyse} disabled={loading}>{loading ? <><LoaderCircle size={16} className="animate-spin" />Analysing with Gemini...</> : <>Analyse Request <Sparkles size={16} /></>}</Button></div>
        </div>
      </Card>
      <div className="mt-8">
        <div className="mb-4 flex items-end justify-between"><div><h2 className="font-bold text-main">Need a starting point?</h2><p className="mt-1 text-sm text-muted">Load an example request to explore the workflow.</p></div><span className="hidden text-[10px] font-bold uppercase tracking-[.15em] text-muted sm:block">Sample requests</span></div>
        <div className="grid gap-3 md:grid-cols-3">{examples.map((example, index) => <button key={example.title} onClick={() => { setRequest(example.text); toast(`${example.title} example loaded.`); }} className="surface rounded-2xl border border-line p-4 text-left transition hover:-translate-y-0.5 hover:border-yellow hover:shadow-md"><div className="mb-3 flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-muted"><FileText size={17} /></span><span className="text-[10px] font-semibold uppercase tracking-wide text-muted">{example.category}</span></div><p className="text-sm font-semibold text-main">{example.title}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{example.text}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-main">Use example <ArrowRight size={13} /></span></button>)}</div>
      </div>
    </div>
  </>;
}
export default function WorkspacePage() {
  return <AppShell><WorkspaceContent /></AppShell>;
}
