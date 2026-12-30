"use client";

import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, BookOpenCheck, Check,
  CheckCircle2, CircleHelp, ClipboardCheck, FileCheck2, Menu, MessageSquareQuote,
  SearchCheck, ShieldCheck, Sparkles, Sun, Users, X,
} from "lucide-react";
import { useState } from "react";
import { Logo, ThemeToggle, Button } from "@/components/ui";

const features = [
  { icon: MessageSquareQuote, title: "Quote-verified requirements", text: "See the exact client words behind every confirmed requirement. No guesswork, just traceable context." },
  { icon: SearchCheck, title: "Smart requirement extraction", text: "Turn a long, messy message into a clean list of scope you can review with confidence." },
  { icon: CircleHelp, title: "Vague-word detection", text: "Spot words like “modern,” “simple,” and “soon” before they become mismatched expectations." },
  { icon: ShieldCheck, title: "Missing information detection", text: "Surface the practical details nobody mentioned yet—timelines, assets, integrations, and more." },
  { icon: ClipboardCheck, title: "Editable project briefs", text: "Shape the findings into a shareable project brief that sounds like you and fits your workflow." },
  { icon: CheckCircle2, title: "Deliverables checklist", text: "Keep decisions and deliverables visible with a checklist that you can update as scope evolves." },
];

const steps = [
  ["01", "Paste the request", "Bring the original client message—rough notes and all."],
  ["02", "Analyse requirements", "Organize clear scope and flag language that needs a second look."],
  ["03", "Verify supporting quotes", "Trace each confirmed item back to the client's own words."],
  ["04", "Review and edit", "Make the brief yours and check off what is ready."],
  ["05", "Copy your brief", "Take a clearer next step with questions and scope in hand."],
];

function ProductPreview() {
  return <div className="relative mx-auto w-full max-w-[560px]">
    <div className="absolute -inset-8 rounded-[36px] bg-yellow/10 blur-2xl" />
    <div className="relative overflow-hidden rounded-[24px] border border-white/15 bg-[#111c31] text-white shadow-2xl shadow-black/25">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-yellow text-navy"><FileCheck2 size={16} /></span><span className="text-sm font-semibold">BriefReady</span><span className="rounded-full bg-white/10 px-2 py-1 text-[10px] text-slate-300">DEMO</span></div>
        <div className="flex gap-1.5"><i className="h-2 w-2 rounded-full bg-white/25" /><i className="h-2 w-2 rounded-full bg-white/25" /><i className="h-2 w-2 rounded-full bg-white/25" /></div>
      </div>
      <div className="p-5 md:p-6">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-xs text-slate-400">PROJECT BRIEF</p><h3 className="mt-1 text-lg font-semibold">Golden Crumb Bakery</h3></div><span className="rounded-full bg-yellow/15 px-2.5 py-1 text-[10px] font-semibold text-yellow">SAMPLE ANALYSIS</span></div>
        <div className="mb-4 rounded-xl border border-white/10 bg-white/[.04] p-3.5"><p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Original request</p><p className="text-xs leading-5 text-slate-300">“We need a page about our story, a menu with our popular items, and somewhere people can order cakes for pickup.”</p></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[.07] p-3"><div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-emerald-300"><CheckCircle2 size={13} /> CONFIRMED</div><p className="text-[11px] leading-4 text-slate-200">Story page and menu</p></div>
          <div className="rounded-xl border border-amber-300/20 bg-amber-300/[.07] p-3"><div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-amber-200"><CircleHelp size={13} /> UNCLEAR</div><p className="text-[11px] leading-4 text-slate-200">“Warm and modern” look</p></div>
          <div className="rounded-xl border border-rose-300/20 bg-rose-300/[.07] p-3"><div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold text-rose-200"><ArrowDown size={13} /> MISSING</div><p className="text-[11px] leading-4 text-slate-200">Menu pricing and assets</p></div>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/[.04] px-3 py-2.5 text-[11px] text-slate-300"><Sparkles size={14} className="text-yellow" />Example interface — sample findings, not AI-generated.</div>
      </div>
    </div>
  </div>;
}

export default function HomePage() {
  const [mobileMenu, setMobileMenu] = useState(false);
  return <main className="overflow-hidden bg-[var(--page)] text-main">
    <header className="relative z-20 border-b border-line bg-[var(--surface)]/90 backdrop-blur">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
          <a href="#home" className="transition hover:text-main">Home</a><a href="#features" className="transition hover:text-main">Features</a><a href="#how-it-works" className="transition hover:text-main">How it works</a><a href="#about" className="transition hover:text-main">About</a>
        </nav>
        <div className="hidden items-center gap-3 md:flex"><ThemeToggle /><Button href="/dashboard" className="min-h-10 px-4">Get Started <ArrowRight size={15} /></Button></div>
        <div className="flex items-center gap-2 md:hidden"><ThemeToggle /><button onClick={() => setMobileMenu(!mobileMenu)} aria-label={mobileMenu ? "Close menu" : "Open menu"} className="rounded-xl border border-line p-2 text-main">{mobileMenu ? <X size={20} /> : <Menu size={20} />}</button></div>
      </div>
      {mobileMenu && <div className="surface absolute left-0 right-0 top-full border-b border-line p-5 shadow-lg md:hidden"><nav className="flex flex-col gap-1">{[["Home", "#home"], ["Features", "#features"], ["How it works", "#how-it-works"], ["About", "#about"]].map(([label, href]) => <a key={label} href={href} onClick={() => setMobileMenu(false)} className="rounded-lg px-3 py-2.5 text-sm text-main hover:bg-[var(--surface-soft)]">{label}</a>)}<Button href="/dashboard" className="mt-2">Get Started <ArrowRight size={15} /></Button></nav></div>}
    </header>

    <section id="home" className="app-grid relative">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:py-24 lg:grid-cols-[1.04fr_.96fr] lg:gap-10 lg:px-8 lg:py-28">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold text-muted shadow-sm"><span className="h-2 w-2 rounded-full bg-yellow" />A clearer start to every project</div>
          <h1 className="max-w-[660px] text-[42px] font-bold leading-[1.08] tracking-[-.045em] text-main sm:text-5xl lg:text-[60px]">Turn unclear client requests into <span className="relative whitespace-nowrap">briefs you can trust.<span className="absolute -bottom-1 left-0 -z-10 h-3 w-full -rotate-1 bg-yellow/55" /></span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted md:text-lg md:leading-8">Stop guessing what your clients mean. Identify confirmed requirements, expose missing details and create project-ready briefs with AI.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button href="/workspace">Start for Free <ArrowRight size={16} /></Button><Button href="#how-it-works" variant="secondary">See How It Works <ArrowDown size={15} /></Button></div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted"><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600" />No credit card required</span><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600" />Start in seconds</span><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600" />Ready when you are</span></div>
        </div>
        <ProductPreview />
      </div>
      <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-yellow/10 blur-3xl" />
    </section>

    <section id="about" className="border-y border-line bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[.8fr_1.2fr] md:items-center md:py-20 lg:px-8">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[.17em] text-amber-700 dark:text-yellow">The cost of “I thought you meant…”</p><h2 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">A vague brief is where good projects go sideways.</h2></div>
        <div className="grid gap-5 sm:grid-cols-3">{[
          ["Scope creep", "Small assumptions quietly turn into extra work and uncomfortable conversations."],
          ["Misunderstandings", "“Make it modern” means something different to everyone in the room."],
          ["Project delays", "Missing assets and late decisions push launch dates further away."],
        ].map(([title, copy], i) => <div key={title} className="border-l-2 border-yellow pl-4"><p className="mb-2 text-sm font-bold">{`0${i + 1} / ${title}`}</p><p className="text-sm leading-6 text-muted">{copy}</p></div>)}</div>
      </div>
    </section>

    <section id="features" className="mx-auto max-w-7xl px-5 py-20 md:py-24 lg:px-8">
      <div className="mx-auto mb-12 max-w-2xl text-center"><p className="mb-3 text-xs font-bold uppercase tracking-[.17em] text-amber-700 dark:text-yellow">Clarity, backed by context</p><h2 className="text-3xl font-bold tracking-tight md:text-4xl">Everything you need to start on solid ground.</h2><p className="mt-4 leading-7 text-muted">Less back-and-forth guessing. More thoughtful questions, shared expectations, and a plan you can actually use.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({ icon: Icon, title, text }) => <article key={title} className="surface group rounded-2xl border border-line p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg"><div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-yellow/20 text-navy transition group-hover:bg-yellow"><Icon size={21} /></div><h3 className="mb-2 font-semibold">{title}</h3><p className="text-sm leading-6 text-muted">{text}</p></article>)}</div>
    </section>

    <section id="how-it-works" className="bg-[#101b30] text-white">
      <div className="mx-auto max-w-7xl px-5 py-20 md:py-24 lg:px-8">
        <div className="mb-12 max-w-xl"><p className="mb-3 text-xs font-bold uppercase tracking-[.17em] text-yellow">A simple, thoughtful workflow</p><h2 className="text-3xl font-bold tracking-tight md:text-4xl">From raw request to ready-to-review.</h2><p className="mt-4 leading-7 text-slate-300">BriefReady organizes the conversation so you can focus on the decisions that matter.</p></div>
        <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-5">{steps.map(([number, title, text], i) => <div key={number} className="relative border-l border-white/15 py-3 pl-5 sm:mb-5 lg:border-l-0 lg:border-t lg:pl-0 lg:pr-5"><span className="mb-5 flex h-9 w-9 items-center justify-center rounded-full border border-yellow/50 text-xs font-bold text-yellow">{number}</span><h3 className="mb-2 text-sm font-semibold">{title}</h3><p className="text-xs leading-5 text-slate-400">{text}</p>{i < steps.length - 1 && <ArrowRight size={17} className="absolute right-4 top-[-9px] hidden text-yellow lg:block" />}</div>)}</div>
        <div className="mt-10"><Button href="/dashboard">Open your dashboard <ArrowUpRight size={15} /></Button></div>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-20 md:py-24 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[.7fr_1.3fr] lg:items-center">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[.17em] text-amber-700 dark:text-yellow">Made for people who make things</p><h2 className="text-3xl font-bold tracking-tight md:text-4xl">A better first step, whatever your project.</h2><p className="mt-4 leading-7 text-muted">Bring client conversations, team assignments, or your next creative collaboration into focus.</p></div>
        <div className="grid gap-4 sm:grid-cols-3">{[
          ["Freelancers", "Set clearer expectations before you estimate or kick off."],
          ["Small agencies", "Align your team and clients around one shared scope."],
          ["Student teams", "Turn a broad assignment into specific tasks and decisions."],
        ].map(([title, text]) => <div key={title} className="surface rounded-2xl border border-line p-5"><Users size={20} className="mb-4 text-amber-700 dark:text-yellow" /><h3 className="mb-2 font-semibold">{title}</h3><p className="text-sm leading-6 text-muted">{text}</p></div>)}</div>
      </div>
    </section>

    <section className="px-5 pb-20 md:pb-24">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-[28px] bg-yellow p-8 text-navy md:flex-row md:items-center md:p-12">
        <div><p className="mb-2 text-xs font-bold uppercase tracking-[.16em] opacity-70">Start with the message you already have</p><h2 className="max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">The next project deserves a clearer beginning.</h2><p className="mt-3 text-sm opacity-75">Open your workspace and start an analysis.</p></div>
        <Button href="/dashboard" variant="white" className="shrink-0">Open Dashboard <ArrowRight size={16} /></Button>
      </div>
    </section>

    <footer className="border-t border-line bg-[var(--surface)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8"><div><Logo /><p className="mt-2 text-xs text-muted">Don’t guess. Show the proof, then ask.</p></div><div className="flex flex-wrap gap-5 text-xs text-muted"><a href="#features" className="hover:text-main">Features</a><a href="#how-it-works" className="hover:text-main">How it works</a></div><div className="text-xs text-muted"><p>© 2025 BriefReady. Built for clearer work.</p><p className="mt-1">Built with ❤️ by Team 2² Coders</p></div></div>
    </footer>
  </main>;
}
