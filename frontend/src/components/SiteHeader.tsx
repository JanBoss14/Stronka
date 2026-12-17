import { Link, NavLink } from "react-router-dom";
import { Show, UserButton } from "@clerk/react";
import { motion } from "motion/react";
import { Smartphone } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useMe } from "@/hooks/useMe";
import { cn } from "@/lib/utils";

const linkCls = ({ isActive }: { isActive: boolean }) =>
  cn(
    "text-sm transition-colors duration-200 hover:text-white",
    isActive ? "text-white" : "text-slate-400",
  );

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
          <a href="/#oferta" data-testid="nav-link-oferta" className="text-sm text-slate-400 transition-colors hover:text-white">Oferta</a>
          <a href="/#jak-to-dziala" data-testid="nav-link-portfolio" className="text-sm text-slate-400 transition-colors hover:text-white">Jak to działa</a>
          <a href="/#kontakt" data-testid="nav-link-kontakt" className="text-sm text-slate-400 transition-colors hover:text-white">Kontakt</a>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <Show when="signed-in">
            <NavLink to="/moje-zamowienia" className={linkCls} data-testid="nav-link-moje-zamowienia">Moje zamówienia</NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkCls} data-testid="nav-link-admin">Panel admina</NavLink>
            )}
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Link to="/sign-in" data-testid="nav-sign-in" className={buttonVariants({ variant: "ghost", size: "sm" })}>Zaloguj</Link>
            <Link to="/sign-up" data-testid="nav-sign-up" className={buttonVariants({ size: "sm" })}>Załóż konto</Link>
          </Show>
        </div>
      </div>
    </motion.header>
  );
}
