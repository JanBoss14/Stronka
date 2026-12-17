import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { toast } from "sonner";
import { Check, QrCode, Nfc, Phone, Mail, MapPin, Star, Instagram, CalendarCheck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { LogoMark } from "@/components/Logo";
import { COMPANY, HERO_STATS, PRICING, SERVICE } from "@/config/company";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPost } from "@/lib/api";
import { formatPLN, grossOf, netNote } from "@/lib/format";
import type { Inquiry, InquiryIn, Package } from "@/lib/types";
import { cn } from "@/lib/utils";

/* ---------- product screens (what the client's customer sees) ---------- */

function ScreenVCard() {
  return (
    <div className="text-center">
      <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#E9E2D3] font-heading text-lg font-semibold text-[#3B2F1C]">AK</div>
      <p className="mt-3 font-heading text-[0.95rem] font-semibold text-[#111827]">Anna Kowalska</p>
      <p className="text-[0.7rem] text-[#6B7280]">Architektka wnętrz, Kraków</p>
      <div className="mt-4 space-y-1.5 text-left text-[0.75rem] text-[#111827]">
        {([[Phone, "+48 600 100 200"], [Mail, "anna@studio.pl"], [MapPin, "ul. Floriańska 12"]] as const).map(([I, t]) => (
          <div key={t} className="flex items-center gap-2.5 rounded-md bg-[#F3F4F6] px-3 py-2"><I className="size-3.5 text-[#6B7280]" />{t}</div>
        ))}
      </div>
      <div className="mt-3 rounded-md bg-[#111827] py-2 text-[0.75rem] font-semibold text-white">Dodaj do kontaktów</div>
    </div>
  );
}

function ScreenMenu() {
  return (
    <div className="text-[0.75rem] text-[#1F2937]">
      <div className="-mx-4 -mt-4 mb-3 bg-[#7C2D12] px-4 pb-3 pt-4 text-white">
        <p className="font-heading text-[0.95rem] font-semibold">Bistro Zielna</p>
        <p className="text-[0.65rem] opacity-80">Otwarte dziś do 22:00</p>
      </div>
      {[["Pierogi ruskie", "32 zł"], ["Żurek na zakwasie", "24 zł"], ["Schabowy z kapustą", "41 zł"], ["Sernik", "18 zł"], ["Lemoniada", "14 zł"]].map(([n, pr]) => (
        <div key={n} className="flex justify-between border-b border-[#E5E7EB] py-2"><span>{n}</span><span className="font-semibold tabular-nums">{pr}</span></div>
      ))}
      <div className="mt-3 rounded-md bg-[#7C2D12] py-2 text-center font-semibold text-white">Zadzwoń i zamów</div>
    </div>
  );
}

function ScreenLinks() {
  return (
    <div className="text-center text-[0.75rem] text-[#0F172A]">
      <div className="mx-auto size-14 rounded-full bg-[#DBEAFE]" />
      <p className="mt-2 font-heading text-[0.9rem] font-semibold">Trener Marek</p>
      <p className="text-[0.65rem] text-[#64748B]">Treningi personalne, Gdańsk</p>
      <div className="mt-3 space-y-1.5">
        {([[CalendarCheck, "Zarezerwuj trening"], [Instagram, "Instagram"], [Star, "Opinie Google"], [QrCode, "Pobierz kod QR"]] as const).map(([I, l]) => (
          <div key={l} className="flex items-center justify-center gap-2 rounded-md border border-[#CBD5E1] py-2"><I className="size-3.5" />{l}</div>
        ))}
      </div>
    </div>
  );
}

function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("w-[220px] rounded-[2rem] border border-white/10 bg-[#05070D] p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]", className)}>
      <div className="relative h-[430px] overflow-hidden rounded-[1.6rem] bg-white px-4 pb-4 pt-9">
        <div className="absolute left-1/2 top-2.5 h-4 w-16 -translate-x-1/2 rounded-full bg-[#05070D]" />
        {children}
      </div>
    </div>
  );
}

/* ---------- hero: the metal NFC card, tilting under the pointer ---------- */

function MetalCard() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 150, damping: 18 });
  const sheen = useTransform(mx, [0, 1], ["-40%", "40%"]);
  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { mx.set(0.5); my.set(0.5); };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className="relative mx-auto h-[460px] w-full max-w-[520px] [perspective:1200px]">
      <PhoneFrame className="absolute right-2 top-0 rotate-[4deg] sm:right-6"><ScreenVCard /></PhoneFrame>
      <motion.div
        style={{ rotateX: rx, rotateY: ry }}
        className="absolute bottom-2 left-0 w-[300px] sm:w-[340px] [transform-style:preserve-3d]"
        aria-label="Metalowa wizytówka NFC"
        role="img"
      >
        <div className="metal-brass relative aspect-[1.586] overflow-hidden rounded-2xl p-6 shadow-[0_50px_80px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.6)]">
          <motion.div style={{ x: sheen }} className="metal-sheen pointer-events-none absolute inset-0" />
          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <LogoMark className="size-7 text-[#2A1C06] [--color-brass:#2A1C06]" />
              <Nfc className="size-6 opacity-70" />
            </div>
            <div>
              <p className="font-heading text-lg font-semibold tracking-[-0.02em]">Anna Kowalska</p>
              <p className="text-xs opacity-70">Architektka wnętrz</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- packages ---------- */

function PackageCard({ p }: { p: Package }) {
  const slug = p.name.toLowerCase().replace("pakiet ", "").replace(/\s+/g, "-");
  return (
    <article
      data-testid={`package-card-${slug}`}
      className={cn(
        "relative flex flex-col rounded-xl border bg-card p-7",
        p.is_popular ? "border-brass/70 shadow-[0_0_0_1px_rgba(227,183,106,0.25),0_30px_60px_-30px_rgba(227,183,106,0.25)]" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="text-lg">{p.name}</h3>
        {p.badge && (
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", p.is_popular ? "bg-brass text-brass-foreground" : "bg-muted text-muted-foreground")}>{p.badge}</span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{p.subtitle}</p>
      <p className="mt-7 font-heading text-[2.4rem] font-semibold leading-none tracking-[-0.04em] tabular-nums" data-testid={`package-price-${slug}`}>
        {formatPLN(grossOf(p.price))} <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">brutto</span>
      </p>
      <p className="mt-2 text-xs text-muted-foreground" data-testid={`package-price-net-${slug}`}>{netNote(p.price)}, płatność jednorazowa</p>
      <ul className="mt-7 flex-1 space-y-3 border-t border-border pt-6 text-sm text-foreground/85">
        {p.features.map((f) => (
          <li key={f} className="flex gap-3"><Check className="mt-0.5 size-4 shrink-0 text-brass" />{f}</li>
        ))}
      </ul>
      <Link
        to={`/zamow/${p.id}`}
        data-testid={`package-order-${slug}`}
        className={cn(buttonVariants({ variant: p.is_popular ? "default" : "outline", size: "lg" }), "mt-8 h-11 w-full")}
      >
        Zamów {p.name.replace("Pakiet ", "")}
      </Link>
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
      className="grid gap-5 rounded-xl border border-border bg-card p-6 sm:grid-cols-2 sm:p-8"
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
      <section className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[640px] bg-[radial-gradient(60%_60%_at_75%_30%,rgba(227,183,106,0.10),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-24 pt-14 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pb-32 lg:pt-24">
          <div>
            <h1 className="text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.04]">
              Twoja firma na jedno dotknięcie telefonu.
            </h1>
            <p className="mt-7 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              Projektujemy mobilne wizytówki i microstrony dla fryzjerów, restauracji, trenerów i gabinetów.
              Klient przykłada telefon do karty NFC i ma Twoje dane, menu albo rezerwację.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#oferta" data-testid="hero-order-cta" className={cn(buttonVariants({ size: "lg" }), "h-12 px-6 text-base")}>Wybierz pakiet</a>
              <a href="#przyklady" data-testid="hero-contact-cta" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 px-6 text-base")}>Zobacz przykłady</a>
            </div>
            <dl className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t sm:gap-6 border-border pt-6" data-testid="hero-stats">
              {HERO_STATS.map((s) => (
                <div key={s.label}>
                  <dt className="font-heading text-base font-semibold text-foreground sm:text-xl">{s.value}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <MetalCard />
        </div>
      </section>

      {/* Examples */}
      <section id="przyklady" className="scroll-mt-20 border-y border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-xl text-3xl sm:text-4xl">Każda branża dostaje własny projekt.</h2>
            <p className="max-w-sm text-muted-foreground">Kolory, układ i treści robimy pod Twoją firmę. Tak wyglądają przykładowe strony na telefonie klienta.</p>
          </div>
          <div className="mt-14 flex snap-x gap-8 overflow-x-auto pb-4 lg:justify-between lg:overflow-visible">
            {[
              ["Wizytówka", "Architektka wnętrz", <ScreenVCard key="v" />],
              ["Menu", "Bistro", <ScreenMenu key="m" />],
              ["Linki i rezerwacje", "Trener personalny", <ScreenLinks key="l" />],
            ].map(([t, who, screen]) => (
              <figure key={t as string} className="shrink-0 snap-center">
                <PhoneFrame>{screen}</PhoneFrame>
                <figcaption className="mt-5"><p className="font-medium">{t}</p><p className="text-sm text-muted-foreground">{who}</p></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="oferta" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-28 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Pakiety</h2>
          <p className="mt-4 text-lg text-muted-foreground">Płacisz raz. Hosting przez 12 miesięcy jest w cenie. Przelewem albo przy odbiorze karty.</p>
        </div>
        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3" data-testid="packages-grid">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-[520px] animate-pulse rounded-xl bg-card" />)}
          {isError && <p className="text-muted-foreground" data-testid="packages-error">Nie udało się wczytać oferty. Odśwież stronę za chwilę albo napisz do nas.</p>}
          {!isError && packages?.map((p) => <PackageCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* How it works */}
      <section id="jak-to-dziala" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-28 lg:px-8">
        <h2 className="text-3xl sm:text-4xl">Jak to działa</h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Wybierasz pakiet", "i wypełniasz krótki brief: czym się zajmujesz, gdzie Cię znaleźć, jakie masz zdjęcia."],
            ["Płacisz", "przelewem (dane i proformę dostaniesz e-mailem) albo przy odbiorze karty NFC."],
            ["Akceptujesz projekt", "Dostajesz link podglądu, zgłaszasz poprawki, a po akceptacji publikujemy stronę."],
            ["Odbierasz stronę i kartę", "z kodem QR, a w wyższych pakietach także z wizytówką NFC."],
          ].map(([t, d], i) => (
            <li key={t} className="bg-background p-7">
              <span className="font-heading text-sm font-medium text-brass">Krok {i + 1}</span>
              <p className="mt-4 font-heading text-base font-semibold">{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Contact */}
      <section id="kontakt" className="border-t border-border bg-card/50">
        <div className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-4 py-24 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div>
            <h2 className="text-3xl sm:text-4xl">Masz pytanie albo nietypowy projekt?</h2>
            <p className="mt-5 text-muted-foreground">Napisz, czego potrzebujesz. Odpowiemy z wyceną, do niczego nie zobowiązuje.</p>
            <p className="mt-8 flex items-center gap-3 text-foreground/85"><Mail className="size-4 text-brass" /> <a href={`mailto:${COMPANY.email}`} className="hover:text-brass">{COMPANY.email}</a></p>
            <p className="mt-3 flex items-center gap-3 text-foreground/85"><Phone className="size-4 text-brass" /> <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-brass">{COMPANY.phone}</a></p>
          </div>
          <InquiryForm />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 text-sm text-muted-foreground lg:px-8" data-testid="offer-terms">
        <p>
          Ceny zawierają {PRICING.vatExempt ? "informację o zwolnieniu z VAT" : `${Math.round(PRICING.vatRate * 100)}% VAT`}. {PRICING.deliveryInfo}.
          Termin realizacji: {SERVICE.leadTime}. Hosting po 12 miesiącach: {SERVICE.hostingAfterFreePeriod}.
          Szczegóły w <Link to="/regulamin" className="text-brass underline">regulaminie</Link>.
        </p>
      </section>
      <SiteFooter />
    </div>
  );
}
