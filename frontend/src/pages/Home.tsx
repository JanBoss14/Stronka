import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Check, QrCode, Nfc, Phone, Mail, MapPin, Zap, Palette } from "lucide-react";
import { LogoMark } from "@/components/Logo";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { COMPANY, HERO_STATS, PRICING, SERVICE } from "@/config/company";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPost } from "@/lib/api";
import { formatPLN, grossOf, netNote } from "@/lib/format";
import type { Inquiry, InquiryIn, Package } from "@/lib/types";
import { cn } from "@/lib/utils";

const spring = { type: "spring" as const, damping: 25, stiffness: 300 };
const DEMO_TABS = [
  { id: "vcard", label: "Wizytówka" },
  { id: "menu", label: "Menu" },
  { id: "links", label: "Linki" },
];

function PhoneMockup() {
  const [tab, setTab] = useState("vcard");
  return (
    <div className="relative mx-auto w-[272px]">
      <div className="relative rounded-[2.6rem] bg-ink p-2.5 shadow-[0_30px_60px_-30px_rgba(20,32,28,0.55)]">
        <div className="absolute left-1/2 top-4 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-ink" />
        <div className="h-[480px] overflow-hidden rounded-[2.1rem] bg-paper px-5 pb-5 pt-11">
          <div className="-mx-1 mb-5 flex gap-1 rounded-full bg-muted p-1" role="tablist" aria-label="Przykładowe strony" data-testid="hero-demo-tabs">
            {DEMO_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                data-testid={`hero-demo-tab-${t.id}`}
                className={cn(
                  "relative flex-1 rounded-full px-1 py-1.5 text-[0.7rem] font-semibold transition-colors",
                  tab === t.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab === t.id && <motion.span layoutId="demo-pill" transition={spring} className="absolute inset-0 rounded-full bg-primary" />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
            {tab === "vcard" && (
              <div className="text-center">
                <div className="mx-auto grid size-20 place-items-center rounded-full bg-lime font-heading text-2xl font-bold text-ink">AK</div>
                <p className="mt-3 font-heading text-lg font-bold">Anna Kowalska</p>
                <p className="text-xs text-muted-foreground">Architektka wnętrz, Kraków</p>
                <div className="mt-5 space-y-2 text-left text-sm">
                  {[[Phone, "+48 600 100 200"], [Mail, "anna@studio.pl"], [MapPin, "ul. Floriańska 12"]].map(([Icon, t], i) => {
                    const I = Icon as typeof Phone;
                    return (
                      <div key={i} className="flex items-center gap-3 rounded-lg bg-card px-3 py-2.5 ring-1 ring-border">
                        <I className="size-4 text-primary" />{t as string}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground">Dodaj do kontaktów</div>
              </div>
            )}
            {tab === "menu" && (
              <div className="space-y-2 text-sm">
                <p className="font-heading text-lg font-bold">Bistro Zielna</p>
                <p className="pb-1 text-xs text-muted-foreground">Dziś do 22:00</p>
                {[["Pierogi ruskie", "32 zł"], ["Żurek na zakwasie", "24 zł"], ["Sernik", "18 zł"], ["Lemoniada", "14 zł"]].map(([n, pr]) => (
                  <div key={n} className="flex justify-between rounded-lg bg-card px-3 py-2.5 ring-1 ring-border">
                    <span>{n}</span><span className="font-semibold tabular-nums text-primary">{pr}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === "links" && (
              <div className="space-y-2 text-center text-sm">
                <QrCode className="mx-auto size-24 text-ink" />
                {["Instagram", "Rezerwacja online", "Portfolio", "Opinie Google"].map((l) => (
                  <div key={l} className="rounded-lg bg-card py-2.5 ring-1 ring-border">{l}</div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
      {/* NFC card leaning against the phone — the page's one ambient motion */}
      <div className="absolute -bottom-16 -left-24 hidden sm:block" aria-hidden="true">
        <span className="animate-nfc-ping absolute -right-3 -top-3 size-12 rounded-full border-2 border-lime" />
        <div className="animate-tap flex h-[104px] w-[164px] flex-col justify-between rounded-xl bg-primary p-3.5 text-paper shadow-[0_18px_40px_-18px_rgba(20,32,28,0.6)]">
          <div className="flex items-start justify-between">
            <LogoMark className="size-7 [--color-primary:#14201C]" />
            <Nfc className="size-5 text-lime" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold leading-tight">Anna Kowalska</p>
            <p className="text-[0.65rem] text-paper/70">Przyłóż telefon</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PackageCard({ p }: { p: Package }) {
  const slug = p.name.toLowerCase().replace("pakiet ", "").replace(/\s+/g, "-");
  return (
    <article
      data-testid={`package-card-${slug}`}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl bg-card",
        p.is_popular ? "ring-2 ring-primary lg:-my-4" : "ring-1 ring-border",
      )}
    >
      {p.is_popular && (
        <p className="bg-lime px-6 py-2 text-sm font-semibold text-ink">{p.badge || "Najczęściej wybierany"}</p>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-2xl font-bold">{p.name}</h3>
          {!p.is_popular && p.badge && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{p.badge}</span>}
        </div>
        <p className="text-sm text-muted-foreground">{p.subtitle}</p>
        <p className="mt-5 font-heading text-4xl font-bold tabular-nums tracking-tight" data-testid={`package-price-${slug}`}>
          {formatPLN(grossOf(p.price))} <span className="text-sm font-normal tracking-normal text-muted-foreground">brutto</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground" data-testid={`package-price-net-${slug}`}>
          {netNote(p.price)}, płatność jednorazowa
        </p>
        <ul className="mt-5 flex-1 space-y-2.5 border-t border-border pt-5 text-sm text-foreground/85">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>
          ))}
        </ul>
        <Link
          to={`/zamow/${p.id}`}
          data-testid={`package-order-${slug}`}
          className={cn(buttonVariants({ variant: p.is_popular ? "default" : "outline", size: "lg" }), "mt-6 w-full")}
        >
          Zamów {p.name.replace("Pakiet ", "")}
        </Link>
      </div>
    </article>
  );
}

function InquiryForm() {
  const empty: InquiryIn = { name: "", email: "", phone: "", message: "" };
  const [form, setForm] = useState<InquiryIn>(empty);
  const m = useMutation({
    mutationFn: (body: InquiryIn) => apiPost<Inquiry>("/inquiries", body),
    onSuccess: () => {
      toast.success("Dziękujemy! Odezwiemy się w ciągu 24h.");
      setForm(empty);
    },
    onError: () => toast.error("Nie udało się wysłać zapytania. Sprawdź dane."),
  });
  const set = (k: keyof InquiryIn) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate(form);
      }}
      className="grid gap-4 rounded-2xl bg-card p-6 ring-1 ring-border sm:grid-cols-2 sm:p-8"
      data-testid="inquiry-form"
    >
      <div className="space-y-2"><Label htmlFor="iq-name">Imię i nazwisko</Label><Input id="iq-name" required value={form.name} onChange={set("name")} data-testid="inquiry-name" /></div>
      <div className="space-y-2"><Label htmlFor="iq-email">E-mail</Label><Input id="iq-email" type="email" required value={form.email} onChange={set("email")} data-testid="inquiry-email" /></div>
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="iq-phone">Telefon (opcjonalnie)</Label><Input id="iq-phone" value={form.phone} onChange={set("phone")} data-testid="inquiry-phone" /></div>
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="iq-msg">Opisz czego potrzebujesz</Label><Textarea id="iq-msg" required minLength={3} rows={4} value={form.message} onChange={set("message")} data-testid="inquiry-message" /></div>
      <Button type="submit" size="lg" disabled={m.isPending} className="sm:col-span-2" data-testid="inquiry-submit">
        {m.isPending ? "Wysyłanie…" : "Wyślij zapytanie"}
      </Button>
      <p className="text-xs text-muted-foreground sm:col-span-2" data-testid="inquiry-privacy-note">
        Administratorem danych jest {COMPANY.legalName}. Dane z formularza wykorzystamy wyłącznie, aby odpowiedzieć na
        zapytanie i przygotować wycenę. Szczegóły i Twoje prawa: <Link to="/polityka-prywatnosci" className="text-primary underline">polityka prywatności</Link>.
      </p>
    </form>
  );
}

export default function Home() {
  const { data: packages, isError, isLoading } = useQuery({ queryKey: ["packages"], queryFn: () => apiGet<Package[]>("/packages") });
  return (
    <div className="min-h-screen overflow-x-hidden">
      <SiteHeader />
      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-16 px-4 pb-20 pt-12 lg:grid-cols-[1.25fr_1fr] lg:px-8 lg:pb-28 lg:pt-20">
        <div>
          <h1 className="text-[clamp(2.75rem,7vw,5.75rem)] font-bold leading-[0.95]">
            Strona, która jest po Twojej stronie.
          </h1>
          <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-foreground/80">
            Mobilne wizytówki i microstrony dla małych firm: fryzjerów, bistro, trenerów, gabinetów.
            Projekt, hosting i karta NFC w jednej, jednorazowej cenie.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#oferta" data-testid="hero-order-cta" className={buttonVariants({ size: "lg" })}>Zobacz pakiety i ceny</a>
            <a href="#kontakt" data-testid="hero-contact-cta" className={buttonVariants({ size: "lg", variant: "outline" })}>Zadaj pytanie</a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/80" data-testid="hero-stats">
            {HERO_STATS.map((s) => (
              <li key={s.label} className="flex items-center gap-2"><Check className="size-4 text-primary" /><span><strong className="font-semibold text-foreground">{s.value}</strong> {s.label}</span></li>
            ))}
          </ul>
        </div>
        <PhoneMockup />
      </section>

      <p className="border-y border-border bg-card px-4 py-4 text-center text-sm text-muted-foreground">
        Robimy strony dla restauracji, salonów fryzjerskich, architektów, fotografów, trenerów, kancelarii i gabinetów.
      </p>

      {/* Packages */}
      <section id="oferta" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-4xl font-bold sm:text-5xl">Trzy pakiety, jedna płatność.</h2>
          <p className="mt-4 text-lg text-foreground/80">Bez abonamentu przez pierwsze 12 miesięcy. Zapłacisz przelewem albo przy odbiorze karty.</p>
        </div>
        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3" data-testid="packages-grid">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-[420px] animate-pulse rounded-2xl bg-muted" />)}
          {isError && <p className="text-muted-foreground" data-testid="packages-error">Nie udało się wczytać oferty. Odśwież stronę za chwilę albo napisz do nas.</p>}
          {!isError && packages?.map((p) => <PackageCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* How it works */}
      <section id="jak-to-dziala" className="scroll-mt-20 bg-muted">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 py-24 lg:grid-cols-[1fr_1.4fr] lg:px-8">
          <div>
            <h2 className="text-4xl font-bold sm:text-5xl">Jak to działa</h2>
            <p className="mt-4 text-lg text-foreground/80">Cztery kroki od zamówienia do gotowej strony. Projekt zobaczysz i poprawisz przed publikacją.</p>
            <div className="mt-10 grid gap-6 sm:grid-cols-3 lg:grid-cols-1">
              {[[Zap, "Szybka na telefonie", "Lekki kod, który ładuje się w zasięgu jednej kreski."], [Nfc, "Karta NFC", "Klient przykłada telefon i ma Twoje dane w kontaktach."], [Palette, "W Twoich barwach", "Kolory, zdjęcia i teksty dopasowane do firmy."]].map(([Icon, t, d]) => {
                const I = Icon as typeof Zap;
                return (
                  <div key={t as string} className="flex gap-3">
                    <I className="mt-1 size-5 shrink-0 text-primary" />
                    <div><p className="font-semibold">{t as string}</p><p className="text-sm text-muted-foreground">{d as string}</p></div>
                  </div>
                );
              })}
            </div>
          </div>
          <ol className="space-y-4">
            {[
              ["Wybierasz pakiet", "i wypełniasz krótki brief o swojej firmie: co robisz, gdzie Cię znaleźć, jakie masz zdjęcia."],
              ["Płacisz wygodnie", "przelewem (dane i proformę dostaniesz e-mailem) albo przy odbiorze karty NFC."],
              ["Akceptujesz projekt", "Dostajesz link podglądu, zgłaszasz poprawki, a po akceptacji publikujemy stronę."],
              ["Odbierasz stronę i kartę", "z kodem QR, a w wyższych pakietach także z wizytówką NFC."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-5 rounded-2xl bg-card p-6 ring-1 ring-border">
                <span className="font-heading text-4xl font-bold leading-none text-primary tabular-nums [font-stretch:75%]">{i + 1}</span>
                <div><p className="font-heading text-xl font-bold">{t}</p><p className="mt-1 text-foreground/75">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Contact */}
      <section id="kontakt" className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 py-24 lg:grid-cols-[1fr_1.3fr] lg:px-8">
        <div>
          <h2 className="text-4xl font-bold sm:text-5xl">Masz pytanie albo nietypowy projekt?</h2>
          <p className="mt-4 text-muted-foreground">Napisz, czego potrzebujesz. Odpowiemy z wyceną, do niczego nie zobowiązuje.</p>
          <p className="mt-6 flex items-center gap-2 text-foreground/85"><Mail className="size-4 text-primary" /> <a href={`mailto:${COMPANY.email}`} className="hover:text-foreground">{COMPANY.email}</a></p>
          <p className="mt-2 flex items-center gap-2 text-foreground/85"><Phone className="size-4 text-primary" /> <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-foreground">{COMPANY.phone}</a></p>
        </div>
        <InquiryForm />
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 text-sm text-muted-foreground lg:px-8" data-testid="offer-terms">
        <p>
          Ceny zawierają {PRICING.vatExempt ? "informację o zwolnieniu z VAT" : `${Math.round(PRICING.vatRate * 100)}% VAT`}. {PRICING.deliveryInfo}.
          Termin realizacji: {SERVICE.leadTime}. Hosting po 12 miesiącach: {SERVICE.hostingAfterFreePeriod}.
          Szczegóły w <Link to="/regulamin" className="text-primary underline">regulaminie</Link>.
        </p>
      </section>
      <SiteFooter />
    </div>
  );
}
