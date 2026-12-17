import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import motlawa from "@/assets/motlawa.webp";
import motlawaSmall from "@/assets/motlawa-768.webp";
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

/* ---------- reveal on scroll ---------- */

const ease = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- photo band ---------- */

function PhotoBand() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.12, 1.02]);
  return (
    <section ref={ref} className="relative isolate h-[clamp(420px,72vh,680px)] overflow-hidden" aria-labelledby="photo-band-title">
      <motion.img
        src={motlawa}
        srcSet={`${motlawaSmall} 768w, ${motlawa} 1344w`}
        sizes="100vw"
        alt="Nabrzeże Motławy w Gdańsku z Żurawiem i statkami o zachodzie słońca"
        loading="lazy"
        decoding="async"
        style={{ y, scale }}
        className="absolute inset-0 -z-10 size-full object-cover [image-rendering:auto]"
      />
      <div className="absolute inset-0 -z-10 bg-[rgba(12,18,34,0.62)] md:bg-[linear-gradient(90deg,rgba(12,18,34,0.92)_0%,rgba(12,18,34,0.55)_45%,rgba(12,18,34,0.05)_75%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-background to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-background to-transparent" />
      <div className="mx-auto flex h-full max-w-7xl items-center px-4 lg:px-8">
        <Reveal className="max-w-xl">
          <h2 id="photo-band-title" className="text-shadow-photo text-3xl sm:text-5xl">Twoi klienci są w drodze.</h2>
          <p className="text-shadow-photo mt-6 text-lg leading-relaxed text-[#E4E8F0] sm:text-xl">
            Szukają Cię w telefonie: na spacerze, w tramwaju, pod Twoimi drzwiami. Niech od razu zobaczą,
            czym się zajmujesz i jak się z Tobą skontaktować.
          </p>
          <a href="#oferta" className={cn(buttonVariants({ size: "lg" }), "mt-9 h-12 px-6 text-base")}>Wybierz pakiet</a>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- packages ---------- */

function PackageCard({ p }: { p: Package }) {
  const slug = p.name.toLowerCase().replace("pakiet ", "").replace(/\s+/g, "-");
  return (
    <motion.article
      data-testid={`package-card-${slug}`}
      whileHover={{ y: -8 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className={cn(
        "group relative flex w-full flex-col rounded-xl border bg-card p-7 transition-shadow duration-300 shadow-lift hover:shadow-lift-hover",
        p.is_popular ? "border-brass/70 bg-[linear-gradient(180deg,rgba(227,183,106,0.08),transparent_40%),var(--card)]" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 className="text-lg">{p.name}</h3>
        {p.badge && (
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", p.is_popular ? "bg-brass text-brass-foreground" : "bg-muted text-muted-foreground")}>{p.badge}</span>
        )}
      </div>
      <p className="mt-1 text-base text-muted-foreground">{p.subtitle}</p>
      <p className="mt-7 font-heading text-[2.4rem] font-semibold leading-none tracking-[-0.04em] tabular-nums" data-testid={`package-price-${slug}`}>
        {formatPLN(grossOf(p.price))} <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">brutto</span>
      </p>
      <p className="mt-2 text-sm text-muted-foreground" data-testid={`package-price-net-${slug}`}>{netNote(p.price)}, płatność jednorazowa</p>
      <ul className="mt-7 flex-1 space-y-3 border-t border-border pt-6 text-[0.95rem] text-foreground/90">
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
    </motion.article>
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
      className="shadow-lift grid gap-5 rounded-xl border border-border bg-card p-6 sm:grid-cols-2 sm:p-8"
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
            <motion.h1
              className="text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.06]"
              initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, ease }}
            >
              Twoja firma na jedno dotknięcie telefonu.
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.25 }} className="mt-7 max-w-[34rem] text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Projektujemy mobilne wizytówki i microstrony dla fryzjerów, restauracji, trenerów i gabinetów.
              Klient przykłada telefon do karty NFC i ma Twoje dane, menu albo rezerwację.
            </motion.p>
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
          <motion.div initial={{ opacity: 0, y: 40, rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 1, ease, delay: 0.15 }}><MetalCard /></motion.div>
        </div>
      </section>

      <PhotoBand />

      {/* Examples */}
      <section id="przyklady" className="scroll-mt-20 border-b border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-xl text-3xl sm:text-4xl">Każda branża dostaje własny projekt.</h2>
            <p className="max-w-sm text-muted-foreground">Kolory, układ i treści robimy pod Twoją firmę. Tak wyglądają przykładowe strony na telefonie klienta.</p>
          </Reveal>
          <div className="mt-14 flex snap-x gap-8 overflow-x-auto pb-4 lg:justify-between lg:overflow-visible">
            {[
              ["Wizytówka", "Architektka wnętrz", <ScreenVCard key="v" />],
              ["Menu", "Bistro", <ScreenMenu key="m" />],
              ["Linki i rezerwacje", "Trener personalny", <ScreenLinks key="l" />],
            ].map(([t, who, screen], i) => (
              <motion.figure
                key={t as string}
                className="shrink-0 snap-center"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.7, ease, delay: i * 0.12 }}
              >
                <motion.div whileHover={{ y: -12, rotate: i === 1 ? 0 : i === 0 ? -2 : 2 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                  <PhoneFrame>{screen}</PhoneFrame>
                </motion.div>
                <figcaption className="mt-5"><p className="font-medium">{t}</p><p className="text-sm text-muted-foreground">{who}</p></figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="oferta" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-28 lg:px-8">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl">Pakiety</h2>
          <p className="mt-4 text-lg text-muted-foreground">Płacisz raz. Hosting przez 12 miesięcy jest w cenie. Przelewem albo przy odbiorze karty.</p>
        </Reveal>
        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3" data-testid="packages-grid">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-[520px] animate-pulse rounded-xl bg-card" />)}
          {isError && <p className="text-muted-foreground" data-testid="packages-error">Nie udało się wczytać oferty. Odśwież stronę za chwilę albo napisz do nas.</p>}
          {!isError && packages?.map((p, i) => <Reveal key={p.id} delay={i * 0.1} className="flex"><div className="flex w-full"><PackageCard p={p} /></div></Reveal>)}
        </div>
      </section>

      {/* How it works */}
      <section id="jak-to-dziala" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-28 lg:px-8">
        <Reveal><h2 className="text-3xl sm:text-4xl">Jak to działa</h2></Reveal>
        <ol className="shadow-lift mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Wybierasz pakiet", "i wypełniasz krótki brief: czym się zajmujesz, gdzie Cię znaleźć, jakie masz zdjęcia."],
            ["Płacisz", "przelewem (dane i proformę dostaniesz e-mailem) albo przy odbiorze karty NFC."],
            ["Akceptujesz projekt", "Dostajesz link podglądu, zgłaszasz poprawki, a po akceptacji publikujemy stronę."],
            ["Odbierasz stronę i kartę", "z kodem QR, a w wyższych pakietach także z wizytówką NFC."],
          ].map(([t, d], i) => (
            <motion.li
              key={t}
              className="group bg-background p-7 transition-colors duration-300 hover:bg-card"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease, delay: i * 0.1 }}
            >
              <span className="font-heading text-sm font-medium text-brass">Krok {i + 1}</span>
              <p className="mt-4 font-heading text-base font-semibold">{t}</p>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{d}</p>
              <span className="mt-6 block h-px w-8 bg-brass transition-all duration-500 group-hover:w-full" />
            </motion.li>
          ))}
        </ol>
      </section>

      {/* Contact */}
      <section id="kontakt" className="border-t border-border bg-card/50">
        <div className="mx-auto grid max-w-7xl scroll-mt-20 gap-12 px-4 py-24 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <Reveal>
            <h2 className="text-3xl sm:text-4xl">Masz pytanie albo nietypowy projekt?</h2>
            <p className="mt-5 text-muted-foreground">Napisz, czego potrzebujesz. Odpowiemy z wyceną, do niczego nie zobowiązuje.</p>
            <p className="mt-8 flex items-center gap-3 text-foreground/85"><Mail className="size-4 text-brass" /> <a href={`mailto:${COMPANY.email}`} className="hover:text-brass">{COMPANY.email}</a></p>
            <p className="mt-3 flex items-center gap-3 text-foreground/85"><Phone className="size-4 text-brass" /> <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-brass">{COMPANY.phone}</a></p>
          </Reveal>
          <Reveal delay={0.1}><InquiryForm /></Reveal>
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
