"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, FileText } from "lucide-react";
import { AppShell, Button, Card, SectionTitle } from "@/components/ui";
import { templates } from "@/lib/data";

export default function TemplatesPage() {
  const router = useRouter();

  const applyTemplate = (text: string) => {
    window.sessionStorage.setItem("briefready-draft", text);
    window.dispatchEvent(new Event("briefready-draft-change"));
    router.push("/workspace");
  };

  return <AppShell>
    <SectionTitle eyebrow="Project templates" title="Start with a useful example" description="Choose a sample request, then edit it before sending it to Gemini." action={<Button href="/workspace" variant="secondary">Blank workspace</Button>} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{templates.map((template) => <Card key={template.title} className="flex flex-col p-5"><div className="mb-4 flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-muted"><FileText size={18} /></span><span className="rounded-full bg-yellow/20 px-2.5 py-1 text-[10px] font-semibold text-amber-800 dark:text-yellow">{template.category}</span></div><h2 className="font-bold text-main">{template.title}</h2><p className="mt-2 flex-1 text-sm leading-6 text-muted">{template.text}</p><button onClick={() => applyTemplate(template.text)} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-main">Use template <ArrowRight size={15} /></button></Card>)}</div>
  </AppShell>;
}
