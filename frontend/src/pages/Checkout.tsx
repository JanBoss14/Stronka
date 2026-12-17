import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Show, useUser } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Banknote, CheckCircle2, Landmark, Truck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiGet, apiPost } from "@/lib/api";
import { BANK_DETAILS, PAYMENT_LABELS, formatPLN, packageImage } from "@/lib/format";
import type { Order, OrderIn, Package, PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

const spring = { type: "spring" as const, damping: 25, stiffness: 300 };

function Success({ order }: { order: Order }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="rounded-xl border border-emerald-700/50 bg-card p-8" data-testid="order-success">
      <CheckCircle2 className="size-12 text-emerald-400" />
      <h2 className="mt-4 text-3xl font-bold">Zamówienie przyjęte!</h2>
      <p className="mt-2 text-slate-400">Numer zamówienia: <span className="font-mono text-white" data-testid="order-success-number">{order.number}</span></p>
      {order.payment_method === "bank_transfer" ? (
        <div className="mt-6 rounded-lg border border-slate-700 bg-[#131C31] p-5 font-mono text-sm" data-testid="order-bank-details">
          <p className="mb-2 font-sans font-semibold">Dane do przelewu</p>
          <p>Odbiorca: {BANK_DETAILS.holder}</p>
          <p>Konto: {BANK_DETAILS.account}</p>
          <p>Bank: {BANK_DETAILS.bank}</p>
          <p>Kwota: {formatPLN(order.price)}</p>
          <p>Tytuł: {order.number}</p>
        </div>
      ) : (
        <p className="mt-6 text-slate-300">Zapłacisz {formatPLN(order.price)} przy odbiorze materiałów od kuriera.</p>
      )}
      <div className="mt-8 flex gap-3">
        <Link to="/moje-zamowienia" className={buttonVariants()} data-testid="order-success-my-orders">Moje zamówienia</Link>
        <Link to="/" className={buttonVariants({ variant: "outline" })}>Strona główna</Link>
      </div>
    </motion.div>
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
  const m = useMutation({
    mutationFn: (body: OrderIn) => apiPost<Order>("/orders", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders", "mine"] });
      toast.success("Zamówienie zostało złożone");
    },
    onError: (e) => toast.error(e instanceof ApiError && e.status === 422 ? "Uzupełnij poprawnie wymagane pola." : "Nie udało się złożyć zamówienia."),
  });
  const set = (k: keyof OrderIn) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  if (m.data) return <Success order={m.data} />;

  const payOpts: { id: PaymentMethod; icon: typeof Landmark; desc: string; tid: string }[] = [
    { id: "bank_transfer", icon: Landmark, desc: "Otrzymasz dane do przelewu. Realizacja po zaksięgowaniu wpłaty.", tid: "order-form-payment-bank" },
    { id: "cash_on_delivery", icon: Truck, desc: "Gotówką lub kartą u kuriera przy dostawie karty NFC / materiałów.", tid: "order-form-payment-cod" },
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate(form);
      }}
      className="space-y-6"
      data-testid="order-form"
    >
      <fieldset className="grid gap-4 rounded-xl border border-slate-800 bg-card p-6 sm:grid-cols-2">
        <legend className="px-2 font-heading font-semibold">Dane firmy</legend>
        <div className="space-y-2"><Label htmlFor="o-company">Nazwa firmy *</Label><Input id="o-company" required value={form.company_name} onChange={set("company_name")} data-testid="order-form-company-name" /></div>
        <div className="space-y-2"><Label htmlFor="o-nip">NIP</Label><Input id="o-nip" value={form.nip} onChange={set("nip")} data-testid="order-form-nip" /></div>
        <div className="space-y-2"><Label htmlFor="o-contact">Osoba kontaktowa *</Label><Input id="o-contact" required value={form.contact_name} onChange={set("contact_name")} data-testid="order-form-contact-name" /></div>
        <div className="space-y-2"><Label htmlFor="o-email">E-mail *</Label><Input id="o-email" type="email" required value={form.email} onChange={set("email")} data-testid="order-form-email" /></div>
        <div className="space-y-2"><Label htmlFor="o-phone">Telefon *</Label><Input id="o-phone" required minLength={5} value={form.phone} onChange={set("phone")} data-testid="order-form-phone" /></div>
        <div className="space-y-2"><Label htmlFor="o-address">Adres dostawy</Label><Input id="o-address" value={form.address} onChange={set("address")} data-testid="order-form-address" /></div>
        <div className="space-y-2 sm:col-span-2"><Label htmlFor="o-brief">Brief — opisz firmę, kolory, co ma się znaleźć na stronie</Label><Textarea id="o-brief" rows={4} value={form.brief} onChange={set("brief")} data-testid="order-form-notes" /></div>
      </fieldset>
      <fieldset className="rounded-xl border border-slate-800 bg-card p-6">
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
                  active ? "border-blue-500 bg-blue-600/10" : "border-slate-700 hover:border-slate-500",
                )}
              >
                <o.icon className={cn("size-5", active ? "text-sky-400" : "text-slate-400")} />
                <p className="mt-2 font-semibold">{PAYMENT_LABELS[o.id]}</p>
                <p className="text-xs text-slate-400">{o.desc}</p>
                {active && <motion.span layoutId="pay-check" transition={spring} className="absolute right-3 top-3"><CheckCircle2 className="size-5 text-sky-400" /></motion.span>}
              </button>
            );
          })}
        </div>
      </fieldset>
      <Button type="submit" size="lg" className="w-full" disabled={m.isPending} data-testid="order-form-submit">
        <Banknote className="size-4" /> {m.isPending ? "Składanie zamówienia…" : `Zamawiam za ${formatPLN(pkg.price)}`}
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
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-400">Zamówienie</p>
          <h1 className="mb-8 mt-3 text-4xl font-bold">Finalizacja zamówienia</h1>
          <Show when="signed-out">
            <div className="rounded-xl border border-slate-800 bg-card p-8" data-testid="checkout-signin-required">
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
          {isError && <p className="text-slate-400" data-testid="checkout-error">Nie znaleziono pakietu. <Link to="/#oferta" className="text-sky-400 underline">Wróć do oferty</Link></p>}
        </div>
        <AnimatePresence>
          {pkg && (
            <motion.aside initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={spring} className="h-fit overflow-hidden rounded-xl border border-slate-800 bg-card lg:sticky lg:top-24" data-testid="checkout-summary">
              {packageImage(pkg) && <img src={packageImage(pkg)} alt={pkg.name} className="h-40 w-full object-cover" />}
              <div className="p-6">
                <p className="text-sm text-slate-400">Wybrany pakiet</p>
                <h2 className="text-2xl font-bold" data-testid="checkout-package-name">{pkg.name}</h2>
                <p className="text-sm text-slate-400">{pkg.subtitle}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                  {pkg.features.map((f) => <li key={f}>· {f}</li>)}
                </ul>
                <div className="mt-6 flex items-end justify-between border-t border-slate-800 pt-4">
                  <span className="text-slate-400">Do zapłaty</span>
                  <span className="font-heading text-3xl font-bold" data-testid="checkout-total">{formatPLN(pkg.price)}</span>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
