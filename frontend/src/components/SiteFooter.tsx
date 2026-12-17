import { Link } from "react-router-dom";
import { COMPANY } from "@/config/company";
import { LogoMark } from "@/components/Logo";

// Seller identification required on the offer itself (art. 20 ust. 3 P.p., art. 5 u.ś.u.d.e.,
// art. 12 ust. 1 pkt 2–3 u.p.k.) — values come from src/config/company.ts.
export default function SiteFooter() {
  return (
    <footer className="border-t border-border bg-ink py-14 text-sm text-muted-foreground" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 lg:px-8">
        <div>
          <p className="flex items-center gap-2.5 font-heading text-base font-medium text-foreground"><LogoMark className="size-7" />po twojej stronie</p>
          <p className="mt-2 max-w-xs">Microstrony i wizytówki NFC dla małych firm. Projekt, hosting i karta w jednej cenie.</p>
        </div>
        <address className="space-y-1 not-italic" data-testid="footer-company">
          <p className="text-foreground">{COMPANY.legalName}</p>
          <p>{COMPANY.address}</p>
          <p>NIP: {COMPANY.nip} · REGON: {COMPANY.regon}</p>
          <p>{COMPANY.registry}</p>
          <p>
            <a href={`mailto:${COMPANY.email}`} className="hover:text-brass">{COMPANY.email}</a> ·{" "}
            <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-brass">{COMPANY.phone}</a>
          </p>
        </address>
        <nav className="flex flex-col gap-1.5" aria-label="Dokumenty">
          <Link to="/regulamin" className="hover:text-brass" data-testid="footer-terms">Regulamin</Link>
          <Link to="/regulamin#odstapienie" className="hover:text-brass">Odstąpienie od umowy i formularz</Link>
          <Link to="/regulamin#reklamacje" className="hover:text-brass">Reklamacje</Link>
          <Link to="/polityka-prywatnosci" className="hover:text-brass" data-testid="footer-privacy">Polityka prywatności</Link>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-4 text-xs text-muted-foreground/70 lg:px-8">© {new Date().getFullYear()} {COMPANY.brand}</p>
    </footer>
  );
}
