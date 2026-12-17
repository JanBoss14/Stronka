import { Link } from "react-router-dom";
import { COMPANY } from "@/config/company";

// Seller identification required on the offer itself (art. 20 ust. 3 P.p., art. 5 u.ś.u.d.e.,
// art. 12 ust. 1 pkt 2–3 u.p.k.) — values come from src/config/company.ts.
export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[#090D16] py-10 text-sm text-slate-400" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 lg:px-8">
        <div>
          <p className="font-heading text-base font-semibold text-white">{COMPANY.brand}</p>
          <p className="mt-1">Microstrony i wizytówki mobilne</p>
        </div>
        <address className="space-y-1 not-italic" data-testid="footer-company">
          <p className="text-slate-200">{COMPANY.legalName}</p>
          <p>{COMPANY.address}</p>
          <p>NIP: {COMPANY.nip} · REGON: {COMPANY.regon}</p>
          <p>{COMPANY.registry}</p>
          <p>
            <a href={`mailto:${COMPANY.email}`} className="hover:text-white">{COMPANY.email}</a> ·{" "}
            <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-white">{COMPANY.phone}</a>
          </p>
        </address>
        <nav className="flex flex-col gap-1.5" aria-label="Dokumenty">
          <Link to="/regulamin" className="hover:text-white" data-testid="footer-terms">Regulamin</Link>
          <Link to="/regulamin#odstapienie" className="hover:text-white">Odstąpienie od umowy i formularz</Link>
          <Link to="/regulamin#reklamacje" className="hover:text-white">Reklamacje</Link>
          <Link to="/polityka-prywatnosci" className="hover:text-white" data-testid="footer-privacy">Polityka prywatności</Link>
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-7xl px-4 text-xs text-slate-500 lg:px-8">© {new Date().getFullYear()} {COMPANY.brand}</p>
    </footer>
  );
}
