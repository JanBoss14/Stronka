import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { motion } from "motion/react";
import { Menu, Smartphone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useMe } from "@/hooks/useMe";
import { cn } from "@/lib/utils";

const linkCls = ({ isActive }: { isActive: boolean }) =>
  cn(
    "text-sm transition-colors duration-200 hover:text-white",
    isActive ? "text-white" : "text-slate-400",
  );

const SECTIONS = [
  { href: "/#oferta", label: "Oferta", tid: "nav-link-oferta" },
  { href: "/#jak-to-dziala", label: "Jak to działa", tid: "nav-link-jak-to-dziala" },
  { href: "/#kontakt", label: "Kontakt", tid: "nav-link-kontakt" },
];

function MobileMenu({ isAdmin }: { isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const item = "block rounded-md px-3 py-2.5 text-base text-slate-200 hover:bg-slate-800";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid size-9 place-items-center rounded-md text-slate-300 hover:bg-slate-800 md:hidden"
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
            <div className="mt-4 border-t border-slate-800 pt-4">
              <Link to="/regulamin" onClick={close} className={cn(item, "text-sm text-slate-400")}>Regulamin</Link>
              <Link to="/polityka-prywatnosci" onClick={close} className={cn(item, "text-sm text-slate-400")}>Polityka prywatności</Link>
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
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090D16]/80 shadow-lg backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 lg:px-8">
        <Link to="/" data-testid="nav-logo" className="group flex items-center gap-2 font-heading text-lg font-bold">
          <span className="grid size-8 place-items-center rounded-md bg-primary transition-transform duration-300 group-hover:rotate-12">
            <Smartphone className="size-4" />
          </span>
          furomat<span className="text-sky-400">.</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {SECTIONS.map((s) => (
            <a key={s.href} href={s.href} data-testid={s.tid} className="text-sm text-slate-400 transition-colors hover:text-white">{s.label}</a>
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
    </motion.header>
  );
}
