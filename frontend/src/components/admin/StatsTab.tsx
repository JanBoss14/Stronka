import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { apiGet } from "@/lib/api";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLE, formatPLN } from "@/lib/format";
import type { OrderStatus, Stats } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function StatsTab() {
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "stats"], queryFn: () => apiGet<Stats>("/admin/stats") });
  if (isLoading) return <div className="h-64 animate-pulse rounded-xl bg-card" />;
  if (isError || !data) return <p className="text-muted-foreground">Nie udało się wczytać statystyk.</p>;
  const cards = [
    { label: "Przychód netto (bez anulowanych)", value: formatPLN(data.revenue), tid: "admin-stats-revenue" },
    { label: "Zamówienia", value: String(data.total_orders), tid: "admin-stats-orders" },
    { label: "Nowe zapytania", value: `${data.inquiries_new} / ${data.inquiries_total}`, tid: "admin-stats-inquiries" },
    { label: "Klienci", value: String(data.customers), tid: "admin-stats-customers" },
  ];
  const daily = data.daily.map((d) => ({ ...d, label: d.date.slice(5).split("-").reverse().join(".") }));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div key={c.tid} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className="mt-2 font-heading text-3xl font-bold" data-testid={c.tid}>{c.value}</p>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="mb-4 font-heading font-semibold">Przychód netto: ostatnie 14 dni</p>
          <div className="h-64" data-testid="admin-stats-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E3B76A" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#E3B76A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26304A" vertical={false} />
                <XAxis dataKey="label" stroke="#98A2B9" fontSize={12} />
                <YAxis stroke="#98A2B9" fontSize={12} />
                <Tooltip contentStyle={{ background: "#141C30", border: "1px solid #26304A", color: "#ECEEF4", borderRadius: 8 }} formatter={(value: number) => formatPLN(value)} />
                <Area type="monotone" dataKey="revenue" name="Przychód" stroke="#E3B76A" fill="url(#rev)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="mb-3 font-heading font-semibold">Statusy zamówień</p>
            <div className="space-y-2" data-testid="admin-stats-by-status">
              {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((s) => (
                <div key={s} className="flex items-center justify-between text-sm">
                  <span className={cn("rounded-full border px-2.5 py-0.5 text-xs", ORDER_STATUS_STYLE[s])}>{ORDER_STATUS_LABELS[s]}</span>
                  <span className="font-mono">{data.by_status[s] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="mb-3 font-heading font-semibold">Popularność pakietów</p>
            {Object.keys(data.by_package).length === 0 && <p className="text-sm text-muted-foreground">Brak danych</p>}
            {Object.entries(data.by_package).map(([name, n]) => (
              <div key={name} className="flex justify-between py-1 text-sm"><span>{name}</span><span className="font-mono">{n}</span></div>
            ))}
            <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">Śr. wartość zamówienia: <span className="text-foreground">{formatPLN(data.avg_order)}</span></p>
            <p className="text-sm text-muted-foreground">Zrealizowane: <span className="text-foreground">{formatPLN(data.completed_revenue)}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
