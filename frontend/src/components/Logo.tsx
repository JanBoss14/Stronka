import { cn } from "@/lib/utils";

/**
 * „Po Twojej Stronie” — znak: kartka (strona) z zagiętym rogiem
 * i limonkowe kółko tuż obok niej — ktoś, kto stoi „po Twojej stronie”.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9 shrink-0", className)} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M16 6H34L44 16V46a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z" fill="var(--color-primary, #1E5B47)" />
      <path d="M34 6V13a3 3 0 0 0 3 3H44Z" fill="#4E8A73" />
      <rect x="16" y="24" width="18" height="3.5" rx="1.75" fill="var(--color-paper, #F4F5EF)" />
      <rect x="16" y="32" width="11" height="3.5" rx="1.75" fill="var(--color-paper, #F4F5EF)" />
      <circle cx="49" cy="45" r="10" fill="var(--color-lime, #D4F05C)" stroke="var(--color-paper, #F4F5EF)" strokeWidth="3.5" />
    </svg>
  );
}

export default function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <LogoMark />
      {!compact && (
        <span className="font-heading text-[0.95rem] font-bold leading-[0.95] tracking-[-0.02em] [font-stretch:85%]">
          po twojej
          <br />
          stronie
        </span>
      )}
    </span>
  );
}
