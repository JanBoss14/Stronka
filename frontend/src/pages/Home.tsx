import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ArrowRight, Check, QrCode, Nfc, Phone, Mail, MapPin, Sparkles, Zap, Palette, Send } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { COMPANY, HERO_STATS, PRICING, SERVICE } from "@/config/company";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPost } from "@/lib/api";
import { formatPLN, grossOf, netNote, packageImage } from "@/lib/format";
import type { Inquiry, InquiryIn, Package } from "@/lib/types";
import { cn } from "@/lib/utils";

const spring = { type: "spring" as const, damping: 25, stiffness: 300 };
const DEMO_TABS = [
  { id: "vcard", label: "VCard" },
  { id: "menu", label: "Menu" },
  { id: "links", label: "Linki" },
];

function PhoneMockup() {
  const [tab, setTab] = useState("vcard");
  return (
    <div className="relative mx-auto w-[280px]">
      <div className="absolute -inset-10 animate-float rounded-full bg-blue-600/25 blur-3xl" />
      <div className="relative rounded-[2.5rem] border border-slate-700 bg-[#0B1120] p-3 shadow-2xl">
        <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-slate-800" />
        <div className="h-[460px] overflow-hidden rounded-[1.8rem] bg-gradient-to-b from-[#131C31] to-[#0B1120] p-5">
          <div className="mb-4 flex gap-1 rounded-full bg-slate-900/80 p-1" data-testid="hero-demo-tabs">
            {DEMO_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                data-testid={`hero-demo-tab-${t.id}`}
                className={cn(
                  "relative flex-1 rounded-full py-1.5 text-xs font-medium transition-colors",
                  tab === t.id ? "text-white" : "text-slate-400 hover:text-slate-200",
                )}
              >
                {tab === t.id && <motion.span layoutId="demo-pill" transition={spring} className="absolute inset-0 rounded-full bg-primary" />}
                <span className="relative">{t.label}</span>
              </button>
            ))}
          </div>
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
            {tab === "vcard" && (
              <div className="text-center">
                <div className="mx-auto size-20 rounded-full bg-gradient-to-br from-blue-500 to-sky-400" />
                <p className="mt-3 font-heading text-lg font-bold">Anna Kowalska</p>
                <p className="text-xs text-slate-400">Architekt wnętrz · Kraków</p>
                <div className="mt-5 space-y-2 text-left text-sm">
                  {[[Phone, "+48 600 100 200"], [Mail, "anna@studio.pl"], [MapPin, "ul. Floriańska 12"]].map(([Icon, t], i) => {
                    const I = Icon as typeof Phone;
                    return (
                      <div key={i} className="flex items-center gap-3 rounded-lg bg-slate-800/60 px-3 py-2.5">
                        <I className="size-4 text-sky-400" />{t as string}
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 rounded-lg bg-primary py-2.5 text-sm font-semibold">Dodaj do kontaktów</div>
              </div>
            )}
            {tab === "menu" && (
              <div className="space-y-2 text-sm">
                <p className="font-heading text-lg font-bold">Bistro Zielna</p>
                {[["Pierogi ruskie", "32 zł"], ["Żurek", "24 zł"], ["Sernik", "18 zł"], ["Lemoniada", "14 zł"]].map(([n, p]) => (
                  <div key={n} className="flex justify-between rounded-lg bg-slate-800/60 px-3 py-2.5">
                    <span>{n}</span><span className="font-mono text-sky-300">{p}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === "links" && (
              <div className="space-y-2 text-center text-sm">
                <QrCode className="mx-auto size-24 text-slate-200" />
                {["Instagram", "Rezerwacja online", "Portfolio", "Opinie Google"].map((l) => (
                  <div key={l} className="rounded-lg border border-slate-700 py-2.5">{l}</div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function PackageCard({ p, i }: { p: Package; i: number }) {
  const slug = p.name.toLowerCase().replace("pakiet ", "").replace(/\s+/g, "-");
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...spring, delay: i * 0.08 }}
      whileHover={{ y: -8 }}
      data-testid={`package-card-${slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-card",
        p.is_popular ? "animate-glow border-blue-600" : "border-slate-800",
      )}
    >
      <div className="relative h-44 overflow-hidden">
        {packageImage(p) && (
          <img src={packageImage(p)} alt={p.name} className="size-full object-cover transition-transform duration-700 group-hover:scale-110" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
        {p.badge && (
          <span className={cn("absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold", p.is_popular ? "bg-blue-700 text-white" : "bg-slate-900/80 text-slate-200")}>
            {p.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-2xl font-bold">{p.name}</h3>
        <p className="text-sm text-slate-400">{p.subtitle}</p>
        <p className="mt-4 font-heading text-4xl font-bold" data-testid={`package-price-${slug}`}>
          {formatPLN(grossOf(p.price))} <span className="text-sm font-normal text-slate-400">brutto</span>
        </p>
        <p className="mt-1 text-xs text-slate-500" data-testid={`package-price-net-${slug}`}>
          {netNote(p.price)} · płatność jednorazowa
        </p>
        <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-300">
          {p.features.map((f) => (
            <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />{f}</li>
          ))}
        </ul>
        <Link
          to={`/zamow/${p.id}`}
          data-testid={`package-order-${slug}`}
          className={cn(buttonVariants({ variant: p.is_popular ? "default" : "outline", size: "lg" }), "mt-6 w-full")}
        >
          Zamów {p.name.replace("Pakiet ", "")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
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
      className="grid gap-4 rounded-xl border border-slate-800 bg-card p-6 sm:grid-cols-2"
      data-testid="inquiry-form"
    >
      <div className="space-y-2"><Label htmlFor="iq-name">Imię i nazwisko</Label><Input id="iq-name" required value={form.name} onChange={set("name")} data-testid="inquiry-name" /></div>
      <div className="space-y-2"><Label htmlFor="iq-email">E-mail</Label><Input id="iq-email" type="email" required value={form.email} onChange={set("email")} data-testid="inquiry-email" /></div>
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="iq-phone">Telefon (opcjonalnie)</Label><Input id="iq-phone" value={form.phone} onChange={set("phone")} data-testid="inquiry-phone" /></div>
      <div className="space-y-2 sm:col-span-2"><Label htmlFor="iq-msg">Opisz czego potrzebujesz</Label><Textarea id="iq-msg" required minLength={3} rows={4} value={form.message} onChange={set("message")} data-testid="inquiry-message" /></div>
      <Button type="submit" size="lg" disabled={m.isPending} className="sm:col-span-2" data-testid="inquiry-submit">
        <Send className="size-4" /> {m.isPending ? "Wysyłanie…" : "Wyślij zapytanie"}
      </Button>
      <p className="text-xs text-slate-500 sm:col-span-2" data-testid="inquiry-privacy-note">
        Administratorem danych jest {COMPANY.legalName}. Dane z formularza wykorzystamy wyłącznie, aby odpowiedzieć na
        zapytanie i przygotować wycenę. Szczegóły i Twoje prawa: <Link to="/polityka-prywatnosci" className="text-sky-400 underline">polityka prywatności</Link>.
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
        <div className="hero-glow bg-grid absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-[1.2fr_1fr] lg:px-8 lg:py-24">
          <div>
            <motion.p initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1 font-mono text-xs text-sky-300">
              <Sparkles className="size-3.5" /> Microstrony · Wizytówki NFC · QR
            </motion.p>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.08 }} className="mt-6 text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
              Twoja firma<br />w kieszeni <span className="bg-gradient-to-r from-blue-500 to-sky-400 bg-clip-text text-transparent">klienta.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 max-w-xl text-lg text-slate-400">
              Projektujemy szybkie, mobilne microstrony i cyfrowe wizytówki dla firm. Jednorazowa opłata, 12 miesięcy hostingu w cenie, płatność przelewem lub przy odbiorze.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.3 }} className="mt-8 flex flex-wrap gap-3">
              <a href="#oferta" data-testid="hero-order-cta" className={buttonVariants({ size: "lg" })}>Zobacz pakiety <ArrowRight className="size-4" /></a>
              <a href="#kontakt" data-testid="hero-contact-cta" className={buttonVariants({ size: "lg", variant: "outline" })}>Zadaj pytanie</a>
            </motion.div>
            <div className="mt-10 flex flex-wrap gap-8 text-sm text-slate-400" data-testid="hero-stats">
              {HERO_STATS.map((s) => (
                <div key={s.label}><p className="font-heading text-3xl font-bold text-white">{s.value}</p>{s.label}</div>
              ))}
            </div>
          </div>
          <PhoneMockup />
        </div>
        <div className="relative overflow-hidden border-y border-slate-800 bg-[#0B1120] py-3">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-sm text-slate-500">
            {Array.from({ length: 2 }).flatMap((_, k) =>
              ["Restauracje", "Fryzjerzy", "Architekci", "Fotografowie", "Trenerzy", "Kancelarie", "Gabinety", "Freelancerzy"].map((t) => (
                <span key={`${k}-${t}`}>✦ {t}</span>
              )),
            )}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="oferta" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 lg:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Oferta</p>
        <h2 className="mt-3 max-w-2xl text-4xl font-bold sm:text-5xl">Wybierz pakiet. My zajmiemy się resztą.</h2>
        <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-3" data-testid="packages-grid">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className="h-[560px] animate-pulse rounded-xl bg-card" />)}
          {isError && <p className="text-slate-400" data-testid="packages-error">Oferta chwilowo niedostępna — odśwież stronę za moment.</p>}
          {!isError && packages?.map((p, i) => <PackageCard key={p.id} p={p} i={i} />)}
        </div>
      </section>

      {/* How it works — bento */}
      <section id="jak-to-dziala" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 lg:px-8">
        <div className="grid gap-6 md:grid-cols-12">
          <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-card p-8 md:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Jak to działa</p>
            <ol className="mt-6 space-y-6">
              {[
                ["Wybierasz pakiet", "i wypełniasz krótki brief o swojej firmie."],
                ["Płacisz wygodnie", "przelewem (dane i proformę dostaniesz e-mailem) lub przy odbiorze karty NFC."],
                ["Odbierasz gotową stronę", "z kodem QR i — w wyższych pakietach — wizytówką NFC."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-primary/15 font-mono font-bold text-sky-300">0{i + 1}</span>
                  <div><p className="font-heading text-lg font-semibold">{t}</p><p className="text-slate-400">{d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="relative min-h-[280px] overflow-hidden rounded-xl border border-slate-800 md:col-span-5">
            <img src="https://images.pexels.com/photos/6203792/pexels-photo-6203792.jpeg?auto=compress&cs=tinysrgb&h=650&w=940" alt="Microstrona na telefonie" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090D16] to-transparent" />
            <p className="absolute bottom-6 left-6 right-6 font-heading text-2xl font-bold">Lekka strona, zaprojektowana pod telefon.</p>
          </div>
          {[[Zap, "Szybkość", "Lekki kod zoptymalizowany pod urządzenia mobilne."], [Nfc, "NFC", "Jedno dotknięcie telefonu = Twoje dane u klienta."], [Palette, "Design", "Projekt dopasowany do Twojej marki."]].map(([Icon, t, d]) => {
            const I = Icon as typeof Zap;
            return (
              <motion.div key={t as string} whileHover={{ y: -4 }} transition={spring} className="rounded-xl border border-slate-800 bg-card p-6 md:col-span-4">
                <I className="size-6 text-sky-400" />
                <p className="mt-4 font-heading text-lg font-semibold">{t as string}</p>
                <p className="text-sm text-slate-400">{d as string}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Contact */}
      <section id="kontakt" className="mx-auto grid max-w-7xl scroll-mt-20 gap-10 px-4 pb-24 lg:grid-cols-[1fr_1.3fr] lg:px-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Zapytanie</p>
          <h2 className="mt-3 text-4xl font-bold">Masz pytanie lub nietypowy projekt?</h2>
          <p className="mt-4 text-slate-400">Napisz do nas — przygotujemy indywidualną wycenę bez zobowiązań.</p>
          <p className="mt-6 flex items-center gap-2 text-slate-300"><Mail className="size-4 text-sky-400" /> <a href={`mailto:${COMPANY.email}`} className="hover:text-white">{COMPANY.email}</a></p>
          <p className="mt-2 flex items-center gap-2 text-slate-300"><Phone className="size-4 text-sky-400" /> <a href={`tel:${COMPANY.phone.replace(/\s/g, "")}`} className="hover:text-white">{COMPANY.phone}</a></p>
        </div>
        <InquiryForm />
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 text-sm text-slate-400 lg:px-8" data-testid="offer-terms">
        <p>
          Ceny zawierają {PRICING.vatExempt ? "informację o zwolnieniu z VAT" : `${Math.round(PRICING.vatRate * 100)}% VAT`}. {PRICING.deliveryInfo}.
          Termin realizacji: {SERVICE.leadTime}. Hosting po 12 miesiącach: {SERVICE.hostingAfterFreePeriod}.
          Szczegóły w <Link to="/regulamin" className="text-sky-400 underline">regulaminie</Link>.
        </p>
      </section>
      <SiteFooter />
    </div>
  );
}
