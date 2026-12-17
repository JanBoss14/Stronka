import { cn } from "@/lib/utils";

/**
 * „Po Twojej Stronie” — znak: ramka strony (ekranu), której prawa strona
 * jest z mosiądzu. Dosłownie: strona — i to, że stoimy po Twojej stronie.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <path d="M36 9H20A11 11 0 0 0 9 20V44A11 11 0 0 0 20 55H36" fill="none" stroke="currentColor" strokeWidth="8" />
      <path d="M36 9H44A11 11 0 0 1 55 20V44A11 11 0 0 1 44 55H36" fill="none" stroke="var(--color-brass, #E3B76A)" strokeWidth="8" />
    </svg>
  );
}

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <LogoMark />
      <span className="font-heading text-[0.95rem] font-medium tracking-[-0.03em] whitespace-nowrap">po twojej stronie</span>
    </span>
  );
}
