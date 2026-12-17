import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Mail, Phone } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiGet, apiPatch } from "@/lib/api";
import { INQUIRY_STATUS_LABELS, formatDate } from "@/lib/format";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES = Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[];

export default function InquiriesTab() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "inquiries"], queryFn: () => apiGet<Inquiry[]>("/admin/inquiries") });
  const m = useMutation({
    mutationFn: ({ id, status }: { id: string; status: InquiryStatus }) => apiPatch<Inquiry>(`/admin/inquiries/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Zaktualizowano zapytanie");
    },
    onError: () => toast.error("Nie udało się zmienić statusu"),
  });
  if (isLoading) return <div className="h-40 animate-pulse rounded-xl bg-card" />;
  if (isError) return <p className="text-muted-foreground">Nie udało się wczytać zapytań.</p>;
  if (!data?.length) return <p className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground" data-testid="admin-inquiries-empty">Brak zapytań.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2" data-testid="admin-inquiries-list">
      {data.map((q, i) => (
        <motion.div key={q.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
          className={cn("rounded-xl border bg-card p-5", q.status === "nowe" ? "border-primary/60" : "border-border")} data-testid={`admin-inquiry-${q.id}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-heading text-lg font-semibold">{q.name}</p>
              <p className="text-xs text-muted-foreground">{formatDate(q.created_at)}</p>
            </div>
            <Select value={q.status} onValueChange={(v: string) => m.mutate({ id: q.id, status: v as InquiryStatus })}>
              <SelectTrigger size="sm" className="w-36" data-testid={`admin-inquiry-status-${q.id}`}>
                <SelectValue>{(v) => INQUIRY_STATUS_LABELS[v as InquiryStatus]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{INQUIRY_STATUS_LABELS[s]}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/85">{q.message}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a href={`mailto:${q.email}`} className="flex items-center gap-1.5 text-primary hover:underline"><Mail className="size-4" />{q.email}</a>
            {q.phone && <a href={`tel:${q.phone}`} className="flex items-center gap-1.5 text-primary hover:underline"><Phone className="size-4" />{q.phone}</a>}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
