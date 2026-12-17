import { Link, Navigate } from "react-router-dom";
import { Show } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { PackageOpen } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { buttonVariants } from "@/components/ui/button";
import { apiGet } from "@/lib/api";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLE, PAYMENT_LABELS, formatDate, formatPLN, grossOf } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEPS: OrderStatus[] = ["nowe", "oczekuje_platnosci", "w_realizacji", "zakonczone"];
// Cash on delivery is paid on receipt, so "awaiting payment" is not a step before realization.
const COD_STEPS: OrderStatus[] = ["nowe", "w_realizacji", "zakonczone"];

function OrdersList() {
  const { data, isLoading, isError } = useQuery({ queryKey: ["orders", "mine"], queryFn: () => apiGet<Order[]>("/orders/mine") });
  if (isLoading) return <div className="h-40 animate-pulse rounded-xl bg-card" />;
  if (isError) return <p className="text-muted-foreground" data-testid="my-orders-error">Nie udało się wczytać zamówień.</p>;
  if (!data?.length)
    return (
      <div className="rounded-xl border border-dashed border-border p-12 text-center" data-testid="my-orders-empty">
        <PackageOpen className="mx-auto size-10 text-muted-foreground" />
        <p className="mt-4 text-foreground/85">Nie masz jeszcze zamówień.</p>
        <Link to="/#oferta" className={cn(buttonVariants(), "mt-6")}>Przeglądaj pakiety</Link>
      </div>
    );
  return (
    <div className="space-y-4" data-testid="my-orders-list">
      {data.map((o, i) => {
        const steps = o.payment_method === "cash_on_delivery" ? COD_STEPS : STEPS;
        const idx = steps.indexOf(o.status);
        return (
          <motion.div key={o.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-xl border border-border bg-card p-6" data-testid={`my-order-${o.number}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm text-primary">{o.number}</p>
                <h3 className="text-xl font-bold">{o.package_name}</h3>
                <p className="text-sm text-muted-foreground">{o.company_name} · {formatDate(o.created_at)} · {PAYMENT_LABELS[o.payment_method]}</p>
              </div>
              <div className="text-right">
                <span className={cn("rounded-full border px-3 py-1 text-xs font-medium", ORDER_STATUS_STYLE[o.status])} data-testid="my-order-status">{ORDER_STATUS_LABELS[o.status]}</span>
                <p className="mt-2 font-heading text-2xl font-bold">{formatPLN(grossOf(o.price))}</p>
                <p className="text-xs text-muted-foreground">brutto</p>
              </div>
            </div>
            {o.status !== "anulowane" && (
              <div className={cn("mt-5 grid gap-2", steps.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
                {steps.map((s, si) => (
                  <div key={s}>
                    <div className={cn("h-1.5 rounded-full transition-colors duration-500", si <= idx ? "bg-primary" : "bg-muted")} />
                    <p className={cn("mt-1.5 text-[11px]", si <= idx ? "text-foreground" : "text-muted-foreground")}>{ORDER_STATUS_LABELS[s]}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export default function MyOrders() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-8 mt-3 text-3xl font-semibold">Moje zamówienia</h1>
        <Show when="signed-in"><OrdersList /></Show>
        <Show when="signed-out"><Navigate to="/sign-in" replace /></Show>
      </div>
      <SiteFooter />
    </div>
  );
}
