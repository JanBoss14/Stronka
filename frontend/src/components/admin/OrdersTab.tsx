import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { apiGet, apiPatch } from "@/lib/api";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLE, PAYMENT_LABELS, formatDate, formatPLN, grossOf } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export default function OrdersTab() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<Order | null>(null);
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "orders"], queryFn: () => apiGet<Order[]>("/admin/orders") });
  const m = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => apiPatch<Order>(`/admin/orders/${id}/status`, { status }),
    onSuccess: (o) => {
      qc.invalidateQueries({ queryKey: ["admin"] });
      if (open?.id === o.id) setOpen(o);
      toast.success(`Status ${o.number}: ${ORDER_STATUS_LABELS[o.status]}`);
    },
    onError: () => toast.error("Nie udało się zmienić statusu"),
  });

  const rows = (data ?? []).filter(
    (o) =>
      (filter === "all" || o.status === filter) &&
      `${o.number} ${o.company_name} ${o.email} ${o.package_name}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Input placeholder="Szukaj: numer, firma, e-mail…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" data-testid="admin-orders-search" />
        <Select value={filter} onValueChange={(v: string) => setFilter(v)}>
          <SelectTrigger className="w-56" data-testid="admin-orders-filter">
            <SelectValue>{(v) => (v === "all" ? "Wszystkie statusy" : ORDER_STATUS_LABELS[v as OrderStatus])}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie statusy</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{ORDER_STATUS_LABELS[s]}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-xl border border-border bg-card" data-testid="admin-orders-table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Numer</TableHead><TableHead>Klient</TableHead><TableHead>Pakiet</TableHead>
              <TableHead>Płatność</TableHead><TableHead>Kwota netto</TableHead><TableHead>Data</TableHead><TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={7} className="text-muted-foreground">Wczytywanie…</TableCell></TableRow>}
            {isError && <TableRow><TableCell colSpan={7} className="text-muted-foreground">Nie udało się wczytać zamówień.</TableCell></TableRow>}
            {!isLoading && !isError && rows.length === 0 && <TableRow><TableCell colSpan={7} className="text-muted-foreground" data-testid="admin-orders-empty">Brak zamówień.</TableCell></TableRow>}
            {rows.map((o) => (
              <TableRow key={o.id} className="cursor-pointer" onClick={() => setOpen(o)} data-testid={`admin-order-row-${o.number}`}>
                <TableCell className="font-mono text-primary">{o.number}</TableCell>
                <TableCell><p>{o.company_name}</p><p className="text-xs text-muted-foreground">{o.email}</p></TableCell>
                <TableCell>{o.package_name}</TableCell>
                <TableCell className="text-xs">{PAYMENT_LABELS[o.payment_method]}</TableCell>
                <TableCell className="font-mono">{formatPLN(o.price)}</TableCell>
                <TableCell className="text-xs">{formatDate(o.created_at)}</TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Select value={o.status} onValueChange={(v: string) => m.mutate({ id: o.id, status: v as OrderStatus })}>
                    <SelectTrigger size="sm" className={cn("w-48 border", ORDER_STATUS_STYLE[o.status])} data-testid={`admin-order-status-${o.number}`}>
                      <SelectValue>{(v) => ORDER_STATUS_LABELS[v as OrderStatus]}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s} data-testid={`status-option-${s}`}>{ORDER_STATUS_LABELS[s]}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Sheet open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md" data-testid="admin-order-detail">
          {open && (
            <>
              <SheetHeader><SheetTitle className="font-mono">{open.number}</SheetTitle></SheetHeader>
              <div className="space-y-3 px-4 pb-6 text-sm">
                {[
                  ["Pakiet", open.package_name], ["Kwota netto", formatPLN(open.price)], ["Kwota brutto", formatPLN(grossOf(open.price))], ["Firma", open.company_name], ["NIP", open.nip || "—"],
                  ["Kontakt", open.contact_name], ["E-mail", open.email], ["Telefon", open.phone], ["Adres", open.address || "—"],
                  ["Płatność", PAYMENT_LABELS[open.payment_method]], ["Regulamin (wersja)", open.terms_version ?? "brak danych"], ["Żądanie wcześniejszej realizacji", open.early_performance_request === undefined ? "brak danych" : open.early_performance_request ? "TAK" : "NIE (start po 14 dniach)"], ["Status", ORDER_STATUS_LABELS[open.status]], ["Data", formatDate(open.created_at)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-border pb-2"><span className="text-muted-foreground">{k}</span><span className="text-right">{v}</span></div>
                ))}
                <div><p className="text-muted-foreground">Brief</p><p className="mt-1 whitespace-pre-wrap rounded-md bg-muted p-3">{open.brief || "—"}</p></div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
