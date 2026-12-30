"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlignJustify, ArrowRight, Bell, Check, FileCheck2, House, Moon, Search, Settings, Sun, X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "./providers";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 font-bold tracking-tight ${light ? "text-white" : "text-main"}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow text-navy"><FileCheck2 size={21} strokeWidth={2.2} /></span>
      <span className="text-[18px]">Brief<span className="font-medium">Ready</span></span>
    </Link>
  );
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="focus-ring flex h-10 w-10 items-center justify-center rounded-xl border border-line text-muted transition hover:bg-[var(--surface-soft)]">
    {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}{compact && <span className="sr-only">Toggle theme</span>}
  </button>;
}

const navItems = [
  { label: "Home", href: "/", icon: House },
  { label: "Overview", href: "/dashboard", icon: AlignJustify },
  { label: "New Analysis", href: "/workspace", icon: FileCheck2 },
  { label: "My Briefs", href: "/briefs", icon: Check },
  { label: "Templates", href: "/templates", icon: FileCheck2 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const sidebar = <aside className="flex h-full flex-col border-r border-line bg-[var(--surface)] px-4 py-5">
    <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-muted">Workspace</p>
    <nav className="space-y-1">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = pathname === href;
        return <Link key={label} href={href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${active ? "bg-[#101b30] text-white" : "text-muted hover:bg-[var(--surface-soft)] hover:text-main"}`}>
          <Icon size={17} />{label}{label === "New Analysis" && <span className="ml-auto h-2 w-2 rounded-full bg-yellow" />}
        </Link>;
      })}
    </nav>
    <div className="mt-auto">
      <div className="mb-4 rounded-2xl bg-[var(--surface-soft)] p-4">
        <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-yellow/20 text-amber-700"><FileCheck2 size={17} /></div>
        <p className="text-sm font-semibold text-main">Your next great brief starts here.</p>
        <p className="mt-1 text-xs leading-5 text-muted">Turn a rough request into a clear plan.</p>
        <Link href="/workspace" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-main">Start an analysis <ArrowRight size={13} /></Link>
      </div>
    </div>
  </aside>;

  return <div className="min-h-screen">
    <div className="fixed inset-y-0 left-0 z-30 hidden w-[246px] lg:block">{sidebar}</div>
    {mobileOpen && <div className="fixed inset-0 z-40 lg:hidden"><button className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} aria-label="Close navigation" /><div className="relative h-full w-[270px]">{sidebar}</div></div>}
    <div className="min-h-screen lg:pl-[246px]">
      <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b border-line bg-[var(--surface)]/95 px-4 backdrop-blur md:px-8">
        <button className="mr-1 rounded-lg p-2 text-muted hover:bg-[var(--surface-soft)] lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><AlignJustify size={20} /></button>
        <Logo />
        <div className="relative hidden w-full max-w-[340px] sm:block">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setSearchOpen(true); }} onKeyDown={(e) => { if (e.key === "Enter" && search.trim()) { router.push("/results"); setSearchOpen(false); } }} onBlur={() => window.setTimeout(() => setSearchOpen(false), 150)} placeholder="Search briefs..." aria-label="Search briefs" className="h-10 w-full rounded-xl border border-line bg-[var(--surface-soft)] pl-9 pr-3 text-sm text-main outline-none transition focus:border-yellow" />
          {searchOpen && search && <div className="surface soft-shadow absolute top-12 w-full rounded-xl border border-line p-3 text-sm text-muted">{search.toLowerCase().includes("bakery") ? <Link href="/results" className="block rounded-lg p-2 text-main hover:bg-[var(--surface-soft)]">Golden Crumb Bakery Website</Link> : <span className="px-2">Search sample briefs for “{search}”</span>}</div>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <div className="relative">
            <button onClick={() => setNotificationsOpen((open) => !open)} className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line text-muted hover:bg-[var(--surface-soft)]" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-yellow" /></button>
            {notificationsOpen && <div className="surface soft-shadow absolute right-0 top-12 z-30 w-64 rounded-xl border border-line p-4"><p className="text-sm font-semibold text-main">You’re all caught up</p><p className="mt-1 text-xs leading-5 text-muted">New brief activity will show up here.</p></div>}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-7 md:px-8 md:py-9">{children}</main>
      <footer className="mx-auto max-w-[1440px] px-4 pb-6 md:px-8">
        <p className="border-t border-line pt-5 text-xs text-muted">Built with ❤️ by Team 2² Coders</p>
      </footer>
    </div>
  </div>;
}

export function Button({ children, href, variant = "primary", onClick, type = "button", disabled = false, className = "" }: {
  children: React.ReactNode; href?: string; variant?: "primary" | "secondary" | "ghost" | "white"; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean; className?: string;
}) {
  const classes = `focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${variant === "primary" ? "bg-yellow text-navy shadow-sm hover:bg-[#f9d65e] hover:shadow-md" : variant === "secondary" ? "border border-line bg-[var(--surface)] text-main hover:bg-[var(--surface-soft)]" : variant === "white" ? "bg-white text-navy hover:bg-slate-100" : "text-muted hover:bg-[var(--surface-soft)] hover:text-main"} ${className}`;
  if (href) return <Link href={href} onClick={onClick} className={classes}>{children}</Link>;
  return <button type={type} onClick={onClick} disabled={disabled} className={classes}>{children}</button>;
}

export function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div>{eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-amber-700 dark:text-yellow">{eyebrow}</p>}<h1 className="text-2xl font-bold tracking-tight text-main md:text-[30px]">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>}</div>{action}</div>;
}

export function Card({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`surface rounded-2xl border border-line p-5 soft-shadow md:p-6 ${className}`}>{children}</section>;
}
