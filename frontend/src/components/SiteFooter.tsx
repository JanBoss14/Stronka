import { Link } from "react-router-dom";
import { COMPANY } from "@/config/company";
import { LogoMark } from "@/components/Logo";

// Seller identification required on the offer itself (art. 20 ust. 3 P.p., art. 5 u.ś.u.d.e.,
// art. 12 ust. 1 pkt 2–3 u.p.k.) — values come from src/config/company.ts.
export default function SiteFooter() {
  return (
    <footer className="bg-primary py-12 text-sm text-paper/75" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 lg:px-8">
        <div>
          <p className="flex items-center gap-2.5 font-heading text-lg font-bold text-paper"><LogoMark className="size-8 [--color-primary:#14201C]" />{COMPANY.brand}</p>
          <p className="mt-2 max-w-xs">Microstrony i wizytówki NFC dla małych firm. Projektujemy, utrzymujemy, odbieramy telefon.</p>
        </div>
        <address className="space-y-1 not-italic" data-testid="footer-company">
          <p className="text-paper">{COMPANY.legalName}</p>
          <p>{COMPANY.address}</p>
          <p>NIP: {COMPANY.nip} · REGON: {COMPANY.regon}</p>
          <p>{COMPANY.registry}</p>
          <p>
            <a href={`mailto:${COMPANY.email}`} className="hover:text-lime">{COMPANY.email}</a> ·{" "}
            <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-lime">{COMPANY.phone}</a>
          </p>
        </address>
        <nav className="flex flex-col gap-1.5" aria-label="Dokumenty">
          <Link to="/regulamin" className="hover:text-lime" data-testid="footer-terms">Regulamin</Link>
          <Link to="/regulamin#odstapienie" className="hover:text-lime">Odstąpienie od umowy i formularz</Link>
          <Link to="/regulamin#reklamacje" className="hover:text-lime">Reklamacje</Link>
          <Link to="/polityka-prywatnosci" className="hover:text-lime" data-testid="footer-privacy">Polityka prywatności</Link>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-4 text-xs text-paper/55 lg:px-8">© {new Date().getFullYear()} {COMPANY.brand}</p>
    </footer>
  );
}
