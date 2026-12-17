import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { Menu } from "lucide-react";
import Logo from "@/components/Logo";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMe } from "@/hooks/useMe";
import { cn } from "@/lib/utils";

const linkCls = ({ isActive }: { isActive: boolean }) =>
  cn(
    "text-sm transition-colors duration-200 hover:text-foreground",
    isActive ? "text-foreground" : "text-muted-foreground",
  );

const SECTIONS = [
  { href: "/#oferta", label: "Oferta", tid: "nav-link-oferta" },
  { href: "/#jak-to-dziala", label: "Jak to działa", tid: "nav-link-jak-to-dziala" },
  { href: "/#kontakt", label: "Kontakt", tid: "nav-link-kontakt" },
];

function MobileMenu({ isAdmin }: { isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const item = "block rounded-md px-3 py-2.5 text-base text-foreground hover:bg-muted";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-9 place-items-center rounded-md text-foreground/85 hover:bg-muted md:hidden"
        aria-label="Otwórz menu"
        data-testid="nav-mobile-open"
      >
        <Menu className="size-5" />
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-72" data-testid="nav-mobile-menu">
          <SheetHeader><SheetTitle>Menu</SheetTitle></SheetHeader>
          <nav className="px-2">
            {SECTIONS.map((s) => (
              <a key={s.href} href={s.href} onClick={close} className={item}>{s.label}</a>
            ))}
            <Show when="signed-in">
              <Link to="/moje-zamowienia" onClick={close} className={item}>Moje zamówienia</Link>
              {isAdmin && <Link to="/admin" onClick={close} className={item}>Panel admina</Link>}
            </Show>
            <Show when="signed-out">
              <Link to="/sign-in" onClick={close} className={item}>Zaloguj się</Link>
              <Link to="/sign-up" onClick={close} className={item}>Załóż konto</Link>
            </Show>
            <div className="mt-4 border-t border-border pt-4">
              <Link to="/regulamin" onClick={close} className={cn(item, "text-sm text-muted-foreground")}>Regulamin</Link>
              <Link to="/polityka-prywatnosci" onClick={close} className={cn(item, "text-sm text-muted-foreground")}>Polityka prywatności</Link>
            </div>
          </nav>
        </SheetContent>
      </Sheet>
    </>
  );
}

export default function SiteHeader() {
  const { isAdmin } = useMe();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center gap-6 px-4 lg:px-8">
        <Link to="/" data-testid="nav-logo" aria-label="Po Twojej Stronie — strona główna" className="rounded-md">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {SECTIONS.map((s) => (
            <a key={s.href} href={s.href} data-testid={s.tid} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{s.label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Show when="signed-in">
            <span className="hidden items-center gap-4 md:flex">
              <NavLink to="/moje-zamowienia" className={linkCls} data-testid="nav-link-moje-zamowienia">Moje zamówienia</NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkCls} data-testid="nav-link-admin">Panel admina</NavLink>
              )}
            </span>
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Link to="/sign-in" data-testid="nav-sign-in" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex")}>Zaloguj</Link>
            <Link to="/sign-up" data-testid="nav-sign-up" className={buttonVariants({ size: "sm" })}>Załóż konto</Link>
          </Show>
          <MobileMenu isAdmin={isAdmin} />
        </div>
      </div>
    </header>
  );
}
