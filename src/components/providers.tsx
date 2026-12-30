"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CheckCircle2, X } from "lucide-react";

type ThemeContextType = { theme: "light" | "dark"; setTheme: (theme: "light" | "dark") => void; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextType | null>(null);
type ToastData = { id: number; message: string; kind: "success" | "error" };
type ToastContextType = { toast: (message: string, kind?: "success" | "error") => void };
const ToastContext = createContext<ToastContextType | null>(null);
const THEME_EVENT = "briefready-theme-change";

function subscribeTheme(callback: () => void) {
  window.addEventListener(THEME_EVENT, callback);
  return () => window.removeEventListener(THEME_EVENT, callback);
}

function getThemeSnapshot(): "light" | "dark" {
  const saved = window.localStorage.getItem("briefready-theme");
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" {
  return "light";
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const setTheme = useCallback((next: "light" | "dark") => {
    window.localStorage.setItem("briefready-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);
  const toggleTheme = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [setTheme, theme]);
  const toast = useCallback((message: string, kind: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((items) => [...items, { id, message, kind }]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== id)), 3400);
  }, []);
  const themeValue = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return (
    <ThemeContext.Provider value={themeValue}>
      <ToastContext.Provider value={{ toast }}>
        {children}
        <div className="fixed bottom-5 right-5 z-[100] flex w-[min(360px,calc(100vw-40px))] flex-col gap-2" aria-live="polite">
          {toasts.map((item) => (
            <div key={item.id} className="surface soft-shadow flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm text-main">
              <CheckCircle2 size={18} className={item.kind === "error" ? "text-red-500" : "text-emerald-500"} />
              <span className="flex-1">{item.message}</span>
              <button onClick={() => setToasts((items) => items.filter((toastItem) => toastItem.id !== item.id))} aria-label="Dismiss notification" className="text-muted"><X size={16} /></button>
            </div>
          ))}
        </div>
      </ToastContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used within AppProviders");
  return value;
}
export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used within AppProviders");
  return value.toast;
}
