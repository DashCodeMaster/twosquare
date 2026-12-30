"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Clipboard, Copy,
  FileCheck2, FileText, Info, LoaderCircle, MessageSquareQuote, Plus,
  TriangleAlert,
} from "lucide-react";
import { AppShell, Button, Card, SectionTitle } from "@/components/ui";
import { useToast } from "@/components/providers";
import {
  AnalysisResponseSchema,
  type AnalysisResponse,
} from "@/lib/schema";
import { downloadBriefPdf } from "@/lib/pdf";
import { createSavedBrief, readSavedBriefs, upsertSavedBrief } from "@/lib/briefs";
import { verifyAnalysis } from "@/lib/verifier";
import type { AnalysisPayload } from "@/lib/schema";

const briefFields: Array<{ key: keyof AnalysisResponse["brief"]; label: string; maxLength: number }> = [
  { key: "projectOverview", label: "Project overview", maxLength: 2200 },
  { key: "confirmedScope", label: "Confirmed scope", maxLength: 3000 },
  { key: "deliverables", label: "Deliverables", maxLength: 2500 },
  { key: "designRequirements", label: "Design requirements", maxLength: 1800 },
  { key: "contentRequirements", label: "Content requirements", maxLength: 1800 },
  { key: "timeline", label: "Timeline", maxLength: 1200 },
  { key: "clientResponsibilities", label: "Client responsibilities", maxLength: 1800 },
  { key: "pendingDecisions", label: "Pending decisions", maxLength: 2200 },
  { key: "acceptanceCriteria", label: "Acceptance criteria", maxLength: 1800 },
  { key: "openQuestions", label: "Open questions", maxLength: 2200 },
];

const ANALYSIS_EVENT = "briefready-analysis-change";
const CHECKLIST_EVENT = "briefready-deliverables-change";
const HYDRATING = "__briefready_hydrating__";

function subscribeAnalysis(callback: () => void) {
  window.addEventListener(ANALYSIS_EVENT, callback);
  return () => window.removeEventListener(ANALYSIS_EVENT, callback);
}

function getAnalysisSnapshot() {
  return window.sessionStorage.getItem("briefready-analysis");
}

function getServerAnalysisSnapshot() {
  return HYDRATING;
}

function subscribeChecklist(callback: () => void) {
  window.addEventListener(CHECKLIST_EVENT, callback);
  return () => window.removeEventListener(CHECKLIST_EVENT, callback);
}

function getChecklistSnapshot() {
  return window.sessionStorage.getItem("briefready-deliverables");
}

function getServerChecklistSnapshot() {
  return null;
}

const SAVED_ID_EVENT = "briefready-saved-id-change";
function subscribeSavedId(callback: () => void) {
  window.addEventListener(SAVED_ID_EVENT, callback);
  return () => window.removeEventListener(SAVED_ID_EVENT, callback);
}
function getSavedIdSnapshot() {
  return window.sessionStorage.getItem("briefready-saved-id");
}
function getServerSavedIdSnapshot() {
  return null;
}

function formatBrief(analysis: AnalysisResponse) {
  return briefFields.map(({ key, label }) => `${label.toUpperCase()}\n${analysis.brief[key]}`).join("\n\n");
}

function ResultsContent() {
  const analysisSnapshot = useSyncExternalStore(subscribeAnalysis, getAnalysisSnapshot, getServerAnalysisSnapshot);
  const checklistSnapshot = useSyncExternalStore(subscribeChecklist, getChecklistSnapshot, getServerChecklistSnapshot);
  const savedId = useSyncExternalStore(subscribeSavedId, getSavedIdSnapshot, getServerSavedIdSnapshot);
  const [copiedQuestion, setCopiedQuestion] = useState<number | null>(null);
  const toast = useToast();

  const analysis = useMemo(() => {
    if (!analysisSnapshot || analysisSnapshot === HYDRATING) return null;
    try {
      const parsed = AnalysisResponseSchema.safeParse(JSON.parse(analysisSnapshot));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }, [analysisSnapshot]);

  const loadState = analysisSnapshot === HYDRATING
    ? "loading"
    : analysisSnapshot === null ? "empty" : analysis ? "ready" : "invalid";
  const checked = useMemo(() => {
    if (!analysis) return [];
    if (!checklistSnapshot) return Array(analysis.deliverables.length).fill(false);
    try {
      const values: unknown = JSON.parse(checklistSnapshot);
      if (Array.isArray(values) && values.length === analysis.deliverables.length && values.every((value) => typeof value === "boolean")) return values;
    } catch {
      return Array(analysis.deliverables.length).fill(false);
    }
    return Array(analysis.deliverables.length).fill(false);
  }, [analysis, checklistSnapshot]);

  const saveAnalysis = (next: AnalysisResponse) => {
    window.sessionStorage.setItem("briefready-analysis", JSON.stringify(next));
    window.dispatchEvent(new Event(ANALYSIS_EVENT));
  };

  const reverify = (
    originalRequest: string,
    confirmed: AnalysisResponse["confirmed"],
    deliverables: AnalysisResponse["deliverables"],
  ) => {
    if (!analysis) return;
    const payload: AnalysisPayload = {
      summary: analysis.summary,
      confirmed: confirmed.map(({ title, description, sourceQuote, category }) => ({ title, description, sourceQuote, category })),
      unclear: analysis.unclear,
      missing: analysis.missing,
      deliverables: deliverables.map(({ title, description, sourceQuote }) => ({ title, description, sourceQuote })),
      questions: analysis.questions,
      brief: analysis.brief,
    };
    saveAnalysis(verifyAnalysis(payload, originalRequest));
  };

  const copy = async (value: string, success: string) => {
    if (!value.trim()) {
      toast("There is nothing to copy yet.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      toast(success);
    } catch {
      toast("Could not access the clipboard. Check your browser permissions and try again.", "error");
    }
  };

  const updateChecked = (index: number) => {
    const next = checked.map((value, i) => i === index ? !value : value);
    window.sessionStorage.setItem("briefready-deliverables", JSON.stringify(next));
    window.dispatchEvent(new Event(CHECKLIST_EVENT));
  };

  const briefText = useMemo(() => analysis ? formatBrief(analysis) : "", [analysis]);
  const verificationPercent = analysis
    ? analysis.verification.totalCandidates
      ? Math.round((analysis.verification.verified / analysis.verification.totalCandidates) * 100)
      : 0
    : 0;
  const allQuestions = analysis?.questions.map((item, index) => `${index + 1}. [${item.priority}] ${item.question}`).join("\n") ?? "";
  const checklistText = analysis?.deliverables.map((item, index) => `${checked[index] ? "[x]" : "[ ]"} ${item.title}${item.description ? ` — ${item.description}` : ""}`).join("\n") ?? "";
  const everything = analysis
    ? `${briefText}\n\nCONFIRMED REQUIREMENTS\n${analysis.confirmed.map((item) => `- ${item.title}: ${item.description}\n  Source: “${item.sourceQuote}”`).join("\n")}\n\nUNCLEAR REQUIREMENTS\n${analysis.unclear.map((item) => `- ${item.phrase}: ${item.reason}\n  Clarification: ${item.clarification}\n  Question: ${item.question}`).join("\n")}\n\nMISSING INFORMATION\n${analysis.missing.map((item) => `- ${item.field}: ${item.reason}\n  Question: ${item.question}`).join("\n")}\n\nDELIVERABLES CHECKLIST\n${checklistText}\n\nCLIENT QUESTIONS\n${allQuestions}`
    : "";

  if (loadState === "loading") {
    return <Card className="mx-auto mt-10 flex max-w-xl items-center justify-center gap-3 py-12 text-sm text-muted"><LoaderCircle size={18} className="animate-spin" />Loading your analysis...</Card>;
  }

  if (loadState !== "ready" || !analysis) {
    const invalid = loadState === "invalid";
    return <Card className="mx-auto mt-10 max-w-xl py-10 text-center">
      <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${invalid ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300" : "bg-yellow/20 text-amber-900 dark:text-yellow"}`}>{invalid ? <TriangleAlert size={22} /> : <FileText size={22} />}</span>
      <h1 className="mt-4 text-xl font-bold text-main">{invalid ? "This analysis could not be loaded" : "No analysis to show yet"}</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">{invalid ? "The saved result is incomplete or invalid. Run the analysis again to get a fresh result." : "Paste a client request and run an analysis to see verified requirements, open questions, and an editable brief."}</p>
      <Button href="/workspace" className="mt-6"><ArrowLeft size={15} />Go to workspace</Button>
    </Card>;
  }

  const startNew = () => {
    window.sessionStorage.removeItem("briefready-analysis");
    window.sessionStorage.removeItem("briefready-request");
    window.sessionStorage.removeItem("briefready-deliverables");
    window.sessionStorage.removeItem("briefready-draft");
    window.sessionStorage.removeItem("briefready-analysis-error");
    window.sessionStorage.removeItem("briefready-saved-id");
    window.dispatchEvent(new Event(ANALYSIS_EVENT));
    window.dispatchEvent(new Event(CHECKLIST_EVENT));
    window.dispatchEvent(new Event("briefready-draft-change"));
    window.dispatchEvent(new Event(SAVED_ID_EVENT));
  };

  const saveBrief = () => {
    if (!analysis) return;
    const existing = savedId ? readSavedBriefs().find((item) => item.id === savedId) : undefined;
    const saved = existing
      ? { ...existing, analysis, editableBrief: briefText, status: "Ready" as const, title: existing.title || `${analysis.confirmed[0]?.title || "Project"} brief`, updatedAt: new Date().toISOString() }
      : createSavedBrief(analysis, briefText, "Ready");
    upsertSavedBrief(saved);
    window.sessionStorage.setItem("briefready-saved-id", saved.id);
    window.dispatchEvent(new Event(SAVED_ID_EVENT));
    toast(existing ? "Saved brief updated." : "Brief saved to My Briefs.");
  };

  return <>
    <SectionTitle eyebrow="Gemini analysis" title="A clearer picture of the project." description={analysis.summary} action={<Button href="/workspace" variant="secondary" onClick={startNew}><ArrowLeft size={15} />Back to workspace</Button>} />
    <div className="mb-5 flex flex-wrap items-start gap-3 rounded-xl border border-emerald-300/70 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><p><strong>Evidence-checked analysis.</strong> BriefReady checks every confirmed requirement’s exact supporting quote against the original client message. Gemini cannot mark a requirement verified on its own.</p></div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow/25 text-amber-900 dark:text-yellow"><FileCheck2 size={18} /></span><div><p className="text-sm font-semibold text-main">Project request analysis</p><p className="text-xs text-muted">Generated with Gemini <span className="mx-1">·</span> This browser session</p></div></div><div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => copy(briefText, "Generated project brief copied.")}><Copy size={14} />Copy brief</Button><Button variant="secondary" onClick={() => downloadBriefPdf(analysis, briefText, `${analysis.confirmed[0]?.title || "Project"} brief`)}><FileText size={14} />Download PDF</Button><Button onClick={saveBrief}><FileCheck2 size={14} />{savedId ? "Save changes" : "Save brief"}</Button><Button variant="ghost" href="/workspace" onClick={startNew}><Plus size={15} />New analysis</Button></div></div>

    <Card className="mb-6">
      <div className="mb-3 flex items-center gap-2"><MessageSquareQuote size={17} className="text-muted" /><h2 className="font-bold text-main">Original client request</h2></div>
      <textarea value={analysis.originalRequest} onChange={(event) => reverify(event.target.value, analysis.confirmed, analysis.deliverables)} aria-label="Editable original client request" rows={5} className="w-full resize-y rounded-xl border-l-[3px] border-yellow bg-[var(--surface-soft)] px-4 py-3 text-sm leading-7 text-main outline-none focus:ring-2 focus:ring-yellow/20" />
    </Card>

    <div className="mb-5 rounded-xl border border-line bg-[var(--surface-soft)] px-4 py-3 text-xs leading-5 text-muted"><strong className="text-main">Every confirmed requirement is checked against the original client request.</strong> Unsupported statements are flagged for review. Verification remains code-checked if you edit an analysis or source quote.</div>
    <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {[
        { label: "Candidates checked", value: analysis.verification.totalCandidates, tone: "text-main" },
        { label: "Verified from exact quotes", value: analysis.verification.verified, tone: "text-emerald-700 dark:text-emerald-300" },
        { label: "Moved to review", value: analysis.verification.rejected, tone: "text-amber-700 dark:text-amber-300" },
        { label: "Deliverables quote-verified", value: analysis.verification.verifiedDeliverables, tone: "text-emerald-700 dark:text-emerald-300" },
        { label: "Verification percentage", value: `${verificationPercent}%`, tone: "text-main" },
      ].map((item) => <div key={item.label} className="surface rounded-xl border border-line px-4 py-3"><p className={`text-xl font-bold ${item.tone}`}>{item.value}</p><p className="mt-1 text-xs text-muted">{item.label}</p></div>)}
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"><CheckCircle2 size={17} /></span><div><h2 className="font-bold text-main">Confirmed requirements</h2><p className="text-xs text-muted">Exact supporting text verified in the request</p></div></div><div className="flex items-center gap-2"><span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">{analysis.confirmed.length} verified</span><Button variant="secondary" onClick={() => copy(analysis.confirmed.map((item) => `${item.title}: ${item.description}\nSource: “${item.sourceQuote}”`).join("\n\n"), "Verified requirements copied.")}><Copy size={13} />Copy</Button></div></div>
        {analysis.confirmed.length ? <div className="space-y-4">{analysis.confirmed.map((item, index) => <div key={`${item.title}-${index}`} className="rounded-xl border border-line p-3.5"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-main">{item.title}</p><span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"><Check size={11} />Quote verified</span></div><p className="mt-1 text-xs leading-5 text-muted">{item.description}</p><label className="mt-2 block"><span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-muted">Supporting quote</span><input value={item.sourceQuote} onChange={(event) => { const nextConfirmed = analysis.confirmed.map((candidate, candidateIndex) => candidateIndex === index ? { ...candidate, sourceQuote: event.target.value } : candidate); reverify(analysis.originalRequest, nextConfirmed, analysis.deliverables); }} className="w-full rounded-lg border border-line bg-[var(--surface-soft)] px-2.5 py-2 text-xs leading-5 text-main outline-none focus:border-yellow" /></label><span className="mt-2 inline-block rounded-md bg-[var(--surface-soft)] px-2 py-1 text-[10px] text-muted">{item.category}</span></div>)}</div> : <p className="rounded-xl bg-[var(--surface-soft)] p-4 text-sm text-muted">No requirements passed exact-quote verification. Review the unclear items before treating any scope as confirmed.</p>}
      </Card>
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"><Info size={17} /></span><div><h2 className="font-bold text-main">Unclear requirements</h2><p className="text-xs text-muted">Vague wording and unverified claims to review</p></div></div><div className="flex items-center gap-2"><span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">{analysis.unclear.length} to clarify</span><Button variant="secondary" onClick={() => copy(analysis.unclear.map((item) => `${item.phrase}: ${item.reason}\nClarification: ${item.clarification}\nQuestion: ${item.question}`).join("\n\n"), "Unclear requirements copied.")}><Copy size={13} />Copy</Button></div></div>
        {analysis.unclear.length ? <div className="space-y-4">{analysis.unclear.map((item, index) => <div key={`${item.phrase}-${index}`} className="border-l-2 border-amber-400 pl-3.5"><p className="text-sm font-semibold text-main">{item.phrase}</p><p className="mt-1 text-xs leading-5 text-muted">{item.reason}</p><p className="mt-1 text-xs leading-5 text-muted"><strong className="text-main">Clarify:</strong> {item.clarification}</p><p className="mt-1 text-xs leading-5 text-main"><strong>Ask:</strong> {item.question}</p></div>)}</div> : <p className="text-sm text-muted">No unclear wording was identified.</p>}
      </Card>
      <Card>
        <div className="mb-5 flex items-center justify-between gap-2"><div><h2 className="font-bold text-main">Missing information</h2><p className="text-xs text-muted">Relevant details to confirm before committing to scope</p></div><Button variant="secondary" onClick={() => copy(analysis.missing.map((item) => `${item.field}: ${item.reason}\nQuestion: ${item.question}`).join("\n\n"), "Missing information copied.")}><Copy size={14} />Copy missing</Button></div>
        {analysis.missing.length ? <ul className="space-y-3">{analysis.missing.map((item, index) => <li key={`${item.field}-${index}`} className="rounded-xl border border-line p-3"><p className="flex items-start gap-2.5 text-sm font-semibold text-main"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />{item.field}</p><p className="ml-4 mt-1 text-xs leading-5 text-muted">{item.reason}</p><p className="ml-4 mt-2 text-xs leading-5 text-main"><strong>Ask:</strong> {item.question}</p></li>)}</ul> : <p className="text-sm text-muted">No additional project details were identified as missing.</p>}
      </Card>
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-main">Deliverables checklist</h2><p className="mt-1 text-xs text-muted">{checked.filter(Boolean).length} of {analysis.deliverables.length} items complete</p></div><Button variant="secondary" onClick={() => copy(checklistText, "Deliverables checklist copied.")}><Copy size={14} />Copy deliverables</Button></div>
        {analysis.deliverables.length ? <div className="space-y-3">{analysis.deliverables.map((item, index) => <label key={`${item.title}-${index}`} className={`flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3.5 transition hover:bg-[var(--surface-soft)] ${checked[index] ? "opacity-65" : ""}`}><input type="checkbox" checked={checked[index] ?? false} onChange={() => updateChecked(index)} className="mt-0.5 h-4 w-4 rounded accent-[#101b30]" /><span className="flex-1"><span className={`block text-sm leading-5 ${checked[index] ? "text-muted line-through" : "text-main"}`}>{item.title}</span><span className="mt-1 block text-xs leading-5 text-muted">{item.description}</span><span className="mt-2 block text-[11px] text-emerald-700 dark:text-emerald-300"><Check size={11} className="mr-1 inline" />Source verified: “{item.sourceQuote}”</span></span></label>)}</div> : <p className="text-sm text-muted">No deliverables passed exact-quote verification for this request.</p>}
      </Card>
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-main">Questions for the client</h2><p className="mt-1 text-xs text-muted">Edit questions or copy them individually</p></div><Button variant="secondary" onClick={() => copy(allQuestions, "Client questions copied.")}><Copy size={14} />Copy questions</Button></div>
        {analysis.questions.length ? <ol className="space-y-3">{analysis.questions.map((item, index) => <li key={`question-${index}`} className="flex items-start gap-3 rounded-xl bg-[var(--surface-soft)] p-3.5"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[11px] font-bold text-muted">{index + 1}</span><div className="min-w-0 flex-1"><textarea value={item.question} onChange={(event) => { const next = { ...analysis, questions: analysis.questions.map((question, currentIndex) => currentIndex === index ? { ...question, question: event.target.value } : question) }; saveAnalysis(next); }} aria-label={`Edit question ${index + 1}`} rows={2} maxLength={500} className="w-full resize-y bg-transparent text-sm leading-5 text-main outline-none focus:ring-1 focus:ring-yellow" /><span className="mt-1 inline-block rounded-md bg-[var(--surface)] px-2 py-1 text-[10px] text-muted">{item.priority} priority · {item.relatedTo}</span></div><button onClick={() => { setCopiedQuestion(index); void copy(item.question, "Question copied."); window.setTimeout(() => setCopiedQuestion(null), 1200); }} aria-label={`Copy question ${index + 1}`} className="rounded-lg p-1.5 text-muted hover:bg-[var(--surface)] hover:text-main">{copiedQuestion === index ? <Check size={15} /> : <Copy size={15} />}</button></li>)}</ol> : <p className="text-sm text-muted">No clarification questions were generated.</p>}
      </Card>
      <Card className="xl:col-span-2">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><div className="flex items-center gap-2"><FileText size={18} className="text-muted" /><h2 className="font-bold text-main">Generated project brief</h2><span className="rounded-full bg-[var(--surface-soft)] px-2 py-1 text-[10px] font-medium text-muted">Editable</span></div><p className="mt-1 text-xs text-muted">Edit any section. Your changes remain in this browser session.</p></div><Button onClick={() => copy(briefText, "Generated project brief copied.")}><Copy size={14} />Copy brief</Button></div>
        <div className="grid gap-4 md:grid-cols-2">{briefFields.map(({ key, label, maxLength }) => <label key={key} className={key === "projectOverview" || key === "confirmedScope" || key === "pendingDecisions" || key === "openQuestions" ? "md:col-span-2" : ""}><span className="mb-1.5 block text-xs font-semibold text-main">{label}</span><textarea value={analysis.brief[key]} onChange={(event) => saveAnalysis({ ...analysis, brief: { ...analysis.brief, [key]: event.target.value } })} aria-label={`Edit ${label}`} maxLength={maxLength} rows={key === "projectOverview" || key === "confirmedScope" || key === "pendingDecisions" || key === "openQuestions" ? 4 : 3} className="w-full resize-y rounded-xl border border-line bg-[var(--surface-soft)] p-3 text-sm leading-6 text-main outline-none transition focus:border-yellow focus:ring-2 focus:ring-yellow/20" /></label>)}</div>
      </Card>
    </div>
    <div className="mt-7 flex flex-wrap justify-between gap-3"><Button href="/workspace" variant="secondary" onClick={startNew}><ArrowLeft size={15} />Back to workspace</Button><Button href="/workspace" onClick={startNew}>Start new analysis <ArrowRight size={15} /></Button></div>
  </>;
}

export default function ResultsPage() {
  return <AppShell><ResultsContent /></AppShell>;
}
