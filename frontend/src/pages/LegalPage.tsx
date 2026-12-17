import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { marked } from "marked";
import { Download, Printer, TriangleAlert } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { PLACEHOLDER, legalVars } from "@/config/company";
import regulamin from "@/content/regulamin.md?raw";
import polityka from "@/content/polityka-prywatnosci.md?raw";

const DOCS = {
  regulamin: { source: regulamin, file: "regulamin-po-twojej-stronie" },
  "polityka-prywatnosci": { source: polityka, file: "polityka-prywatnosci-po-twojej-stronie" },
} as const;

export type LegalDoc = keyof typeof DOCS;

/** Fills {{VARS}} from src/config/company.ts. Unknown variables are left visible on purpose. */
export function fillVars(md: string) {
  const vars = legalVars();
  return md.replace(/\{\{(\w+)\}\}/g, (m, k: string) => vars[k] ?? m);
}

// "## Heading {#anchor}" → anchor target before the heading (marked has no heading-id syntax).
const withAnchors = (md: string) =>
  md.replace(/^(#{1,6} .*?)\s*\{#([\w-]+)\}\s*$/gm, '<div id="$2" class="scroll-mt-24"></div>\n\n$1');

export default function LegalPage({ doc }: { doc: LegalDoc }) {
  const { hash } = useLocation();
  const { source, file } = DOCS[doc];
  const text = useMemo(() => fillVars(source), [source]);
  // Content is our own repository file, not user input, so rendering its HTML is safe.
  const html = useMemo(() => marked.parse(withAnchors(text), { async: false }) as string, [text]);
  const incomplete = text.includes(PLACEHOLDER);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, html]);

  const download = () => {
    const blob = new Blob([text.replace(/\s*\{#[\w-]+\}/g, "")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${file}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="min-h-screen">
      <div className="print:hidden"><SiteHeader /></div>
      <main className="mx-auto max-w-3xl px-4 py-12">
        {incomplete && (
          <p className="mb-6 flex gap-2 rounded-lg border border-brass/50 bg-brass/10 p-4 text-sm text-foreground print:hidden" data-testid="legal-incomplete">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            Dokument zawiera niewypełnione dane (⬛). Uzupełnij je w src/config/company.ts przed publikacją.
          </p>
        )}
        <div className="mb-8 flex flex-wrap gap-3 print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()} data-testid="legal-print"><Printer className="size-4" /> Pobierz / drukuj (PDF)</Button>
          <Button variant="outline" size="sm" onClick={download} data-testid="legal-download"><Download className="size-4" /> Pobierz plik</Button>
        </div>
        <article className="legal-doc" data-testid={`legal-${doc}`} dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <div className="print:hidden"><SiteFooter /></div>
    </div>
  );
}
