import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Show, useUser } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { CheckCircle2, Landmark, ShieldCheck, Truck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import { BANK_DETAILS, PAYMENT_LABELS, bankConfigured, formatPLN, grossOf, netNote, packageImage } from "@/lib/format";
import type { Order, OrderIn, Package, PaymentMethod } from "@/lib/types";
import { COMPANY, PRICING, SERVICE } from "@/config/company";
import { cn } from "@/lib/utils";

const spring = { type: "spring" as const, damping: 25, stiffness: 300 };

const codFee = (method: PaymentMethod) => (method === "cash_on_delivery" ? PRICING.codFeeGross : 0);

function Success({ order }: { order: Order }) {
  const total = grossOf(order.price) + codFee(order.payment_method);
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="rounded-xl border border-success/40 bg-card p-8" data-testid="order-success">
      <CheckCircle2 className="size-12 text-success" />
      <h2 className="mt-4 text-3xl font-bold">Zamówienie przyjęte</h2>
      <p className="mt-2 text-muted-foreground">Numer zamówienia: <span className="font-mono text-foreground" data-testid="order-success-number">{order.number}</span></p>
      <p className="mt-2 text-muted-foreground">
        Potwierdzenie zamówienia z regulaminem i pouczeniem o prawie odstąpienia wyślemy na adres{" "}
        <span className="text-foreground">{order.email}</span>.
      </p>
      {order.payment_method === "bank_transfer" ? (
        bankConfigured() ? (
          <div className="mt-6 rounded-lg border border-border bg-muted p-5 font-mono text-sm" data-testid="order-bank-details">
            <p className="mb-2 font-sans font-semibold">Dane do przelewu</p>
            <p>Odbiorca: {BANK_DETAILS.holder}</p>
            <p>Konto: {BANK_DETAILS.account}</p>
            <p>Bank: {BANK_DETAILS.bank}</p>
            <p>Kwota: {formatPLN(total)} brutto</p>
            <p>Tytuł: {order.number}</p>
          </div>
        ) : (
          <p className="mt-6 text-foreground/85" data-testid="order-bank-pending">
            Dane do przelewu na kwotę {formatPLN(total)} brutto wyślemy e-mailem razem z proformą.
          </p>
        )
      ) : (
        <p className="mt-6 text-foreground/85">Zapłacisz {formatPLN(total)} brutto przy odbiorze przesyłki od kuriera.</p>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        {order.early_performance_request
          ? "Zgodnie z Twoim żądaniem rozpoczniemy realizację przed upływem terminu na odstąpienie od umowy."
          : "Realizację rozpoczniemy po upływie 14 dni na odstąpienie od umowy, chyba że wcześniej zażądasz jej rozpoczęcia (napisz do nas)."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/moje-zamowienia" className={buttonVariants()} data-testid="order-success-my-orders">Moje zamówienia</Link>
        <Link to="/" className={buttonVariants({ variant: "outline" })}>Strona główna</Link>
      </div>
    </motion.div>
  );
}

function ConsentRow({ id, checked, onChange, children, tid }: { id: string; checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; tid: string }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-foreground/85">
      <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(!!v)} className="mt-0.5" data-testid={tid} />
      <span>{children}</span>
    </label>
  );
}

function OrderForm({ pkg }: { pkg: Package }) {
  const { user } = useUser();
  const qc = useQueryClient();
  const [form, setForm] = useState<OrderIn>({
    package_id: pkg.id,
    company_name: "",
    nip: "",
    contact_name: user?.fullName ?? "",
    email: user?.primaryEmailAddress?.emailAddress ?? "",
    phone: "",
    address: "",
    brief: "",
    payment_method: "bank_transfer",
  });
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [earlyStart, setEarlyStart] = useState(false);
  const m = useMutation({
    mutationFn: (body: OrderIn) => apiPost<Order>("/orders", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders", "mine"] });
      toast.success("Zamówienie zostało złożone");
    },
    onError: (e) => toast.error(e instanceof ApiError && e.status === 422 ? "Uzupełnij poprawnie wymagane pola." : "Nie udało się złożyć zamówienia."),
  });
  const set = (k: keyof OrderIn) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  // The server echo may not carry the consent fields until the backend stores them.
  if (m.data) return <Success order={{ ...m.data, early_performance_request: m.data.early_performance_request ?? earlyStart }} />;

  const cod = form.payment_method === "cash_on_delivery";
  const total = grossOf(pkg.price) + codFee(form.payment_method);

  const payOpts: { id: PaymentMethod; icon: typeof Landmark; desc: string; tid: string }[] = [
    { id: "bank_transfer", icon: Landmark, desc: "Dane do przelewu i proformę otrzymasz e-mailem. Realizacja po zaksięgowaniu wpłaty.", tid: "order-form-payment-bank" },
    {
      id: "cash_on_delivery",
      icon: Truck,
      desc: `Gotówką lub kartą u kuriera przy dostawie karty NFC / materiałów${PRICING.codFeeGross ? ` (+${formatPLN(PRICING.codFeeGross)})` : ""}.`,
      tid: "order-form-payment-cod",
    },
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!acceptTerms) return toast.error("Zaakceptuj regulamin, aby złożyć zamówienie.");
        m.mutate({ ...form, terms_version: SERVICE.termsVersion, early_performance_request: earlyStart });
      }}
      className="space-y-6"
      data-testid="order-form"
    >
      <fieldset className="grid gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <legend className="px-2 font-heading font-semibold">Dane zamawiającego</legend>
        <div className="space-y-2"><Label htmlFor="o-company">Nazwa firmy lub imię i nazwisko *</Label><Input id="o-company" required autoComplete="organization" value={form.company_name} onChange={set("company_name")} data-testid="order-form-company-name" /></div>
        <div className="space-y-2"><Label htmlFor="o-nip">NIP (jeśli kupujesz jako firma)</Label><Input id="o-nip" inputMode="numeric" pattern="[0-9\- ]{10,13}" title="10 cyfr NIP" value={form.nip} onChange={set("nip")} data-testid="order-form-nip" /></div>
        <div className="space-y-2"><Label htmlFor="o-contact">Osoba kontaktowa *</Label><Input id="o-contact" required autoComplete="name" value={form.contact_name} onChange={set("contact_name")} data-testid="order-form-contact-name" /></div>
        <div className="space-y-2"><Label htmlFor="o-email">E-mail *</Label><Input id="o-email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} data-testid="order-form-email" /></div>
        <div className="space-y-2"><Label htmlFor="o-phone">Telefon *</Label><Input id="o-phone" type="tel" required autoComplete="tel" pattern="[+0-9 ()\-]{9,}" title="Numer telefonu (min. 9 cyfr)" value={form.phone} onChange={set("phone")} data-testid="order-form-phone" /></div>
        <div className="space-y-2"><Label htmlFor="o-address">Adres dostawy{cod ? " *" : ""}</Label><Input id="o-address" required={cod} autoComplete="street-address" value={form.address} onChange={set("address")} data-testid="order-form-address" /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="o-brief">Brief: opisz firmę, kolory, co ma się znaleźć na stronie</Label><Textarea id="o-brief" rows={4} value={form.brief} onChange={set("brief")} data-testid="order-form-notes" /></div>
      </fieldset>
      <fieldset className="rounded-xl border border-border bg-card p-6">
        <legend className="px-2 font-heading font-semibold">Metoda płatności</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {payOpts.map((o) => {
            const active = form.payment_method === o.id;
            return (
              <button
                type="button"
                key={o.id}
                onClick={() => setForm({ ...form, payment_method: o.id })}
                data-testid={o.tid}
                aria-pressed={active}
                className={cn(
                  "relative rounded-lg border p-4 text-left transition-[border-color,background-color] duration-200",
                  active ? "border-primary bg-primary/5" : "border-border hover:border-foreground/40",
                )}
              >
                <o.icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
                <p className="mt-2 font-semibold">{PAYMENT_LABELS[o.id]}</p>
                <p className="text-xs text-muted-foreground">{o.desc}</p>
                {active && <motion.span layoutId="pay-check" transition={spring} className="absolute right-3 top-3"><CheckCircle2 className="size-5 text-primary" /></motion.span>}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Pre-order summary shown right before the button (art. 17 ust. 1 u.p.k.) */}
      <section className="space-y-2 rounded-xl border border-border bg-card p-6 text-sm" data-testid="order-summary-before-submit">
        <p className="font-heading text-base font-semibold">Podsumowanie</p>
        <p className="text-foreground/85">{pkg.name}: {pkg.subtitle}</p>
        <p className="text-muted-foreground">Cena: <span className="text-foreground">{formatPLN(grossOf(pkg.price))} brutto</span> ({netNote(pkg.price)}), płatność jednorazowa.</p>
        {cod && PRICING.codFeeGross > 0 && <p className="text-muted-foreground">Opłata za pobranie: {formatPLN(PRICING.codFeeGross)}</p>}
        <p className="text-muted-foreground">Dostawa: {PRICING.deliveryInfo}</p>
        <p className="text-muted-foreground">Termin realizacji: {SERVICE.leadTime}</p>
        <p className="text-muted-foreground">Hosting: 12 miesięcy w cenie; później: {SERVICE.hostingAfterFreePeriod}</p>
        <p className="pt-2 text-base text-foreground">Razem do zapłaty: <span className="font-heading text-xl font-bold" data-testid="order-total-gross">{formatPLN(total)}</span> brutto</p>
      </section>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-6">
        <legend className="px-2 font-heading font-semibold">Zgody i oświadczenia</legend>
        <ConsentRow id="c-terms" checked={acceptTerms} onChange={setAcceptTerms} tid="order-consent-terms">
          * Akceptuję <Link to="/regulamin" target="_blank" className="text-primary underline">regulamin</Link> (wersja {SERVICE.termsVersion}) i
          zapoznałem/-am się z <Link to="/polityka-prywatnosci" target="_blank" className="text-primary underline">polityką prywatności</Link>.
        </ConsentRow>
        <ConsentRow id="c-early" checked={earlyStart} onChange={setEarlyStart} tid="order-consent-early-start">
          Żądam rozpoczęcia realizacji usługi przed upływem 14-dniowego terminu na odstąpienie od umowy. Przyjmuję do
          wiadomości, że po pełnym wykonaniu usługi utracę prawo odstąpienia od umowy, a w razie odstąpienia w trakcie
          realizacji zapłacę za część usługi wykonaną do tego czasu.{" "}
          <span className="text-muted-foreground">(Opcjonalne. Bez tej zgody zaczniemy po 14 dniach. Dotyczy konsumentów i przedsiębiorców na prawach konsumenta.)</span>
        </ConsentRow>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          Sprzedawca: {COMPANY.legalName}, NIP {COMPANY.nip}. Informacje o prawie odstąpienia i wzór formularza znajdziesz
          w <Link to="/regulamin#odstapienie" target="_blank" className="underline">regulaminie</Link>.
        </p>
      </fieldset>

      <Button type="submit" size="lg" className="h-auto w-full flex-col gap-0.5 py-3" disabled={m.isPending} data-testid="order-form-submit">
        <span className="text-base font-semibold">{m.isPending ? "Składanie zamówienia…" : "Zamówienie z obowiązkiem zapłaty"}</span>
        {!m.isPending && <span className="text-xs font-normal opacity-80">{formatPLN(total)} brutto</span>}
      </Button>
    </form>
  );
}

export default function Checkout() {
  const { packageId = "" } = useParams();
  const { data: pkg, isError, isLoading } = useQuery({ queryKey: ["package", packageId], queryFn: () => apiGet<Package>(`/packages/${packageId}`) });
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <h1 className="mb-8 mt-3 text-3xl font-semibold">Finalizacja zamówienia</h1>
          <Show when="signed-out">
            <div className="rounded-xl border border-border bg-card p-8" data-testid="checkout-signin-required">
              <p className="text-lg">Zaloguj się lub załóż konto, aby złożyć zamówienie i śledzić jego status.</p>
              <div className="mt-6 flex gap-3">
                <Link to={`/sign-in?redirect_url=${encodeURIComponent(window.location.href)}`} className={buttonVariants()} data-testid="checkout-signin-link">Zaloguj się</Link>
                <Link to={`/sign-up?redirect_url=${encodeURIComponent(window.location.href)}`} className={buttonVariants({ variant: "outline" })}>Załóż konto</Link>
              </div>
            </div>
          </Show>
          <Show when="signed-in">
            {pkg && <OrderForm pkg={pkg} />}
            {isLoading && <div className="h-96 animate-pulse rounded-xl bg-card" />}
          </Show>
          {isError && <p className="text-muted-foreground" data-testid="checkout-error">Nie znaleziono pakietu. <Link to="/#oferta" className="text-primary underline">Wróć do oferty</Link></p>}
        </div>
        <AnimatePresence>
          {pkg && (
            <motion.aside initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="h-fit overflow-hidden rounded-xl border border-border bg-card lg:sticky lg:top-24" data-testid="checkout-summary">
              {packageImage(pkg) && <img src={packageImage(pkg)} alt={pkg.name} className="h-40 w-full object-cover" />}
              <div className="p-6">
                <p className="text-sm text-muted-foreground">Wybrany pakiet</p>
                <h2 className="text-2xl font-bold" data-testid="checkout-package-name">{pkg.name}</h2>
                <p className="text-sm text-muted-foreground">{pkg.subtitle}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-foreground/85">
                  {pkg.features.map((f) => <li key={f}>· {f}</li>)}
                </ul>
                <div className="mt-6 border-t border-border pt-4">
                  <div className="flex items-end justify-between">
                    <span className="text-muted-foreground">Cena brutto</span>
                    <span className="font-heading text-3xl font-bold" data-testid="checkout-total">{formatPLN(grossOf(pkg.price))}</span>
                  </div>
                  <p className="mt-1 text-right text-xs text-muted-foreground">{netNote(pkg.price)}</p>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
      <SiteFooter />
    </div>
  );
}
