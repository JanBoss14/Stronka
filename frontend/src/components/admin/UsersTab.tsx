import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ApiError, apiGet, apiPatch } from "@/lib/api";
import type { UsersOut } from "@/lib/types";

const ROLE_LABELS: Record<string, string> = { admin: "Administrator", customer: "Klient" };

export default function UsersTab() {
  const qc = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "users"], queryFn: () => apiGet<UsersOut>("/users") });
  const m = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => apiPatch(`/users/${id}/role`, { role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("Zmieniono rolę");
    },
    onError: (e) => toast.error(e instanceof ApiError && e.status === 409 ? "Musi zostać przynajmniej jeden admin" : "Nie udało się zmienić roli"),
  });
  return (
    <div className="rounded-xl border border-border bg-card" data-testid="admin-users-table">
      <Table>
        <TableHeader><TableRow><TableHead>Użytkownik</TableHead><TableHead>E-mail</TableHead><TableHead>Rola</TableHead></TableRow></TableHeader>
        <TableBody>
          {isLoading && <TableRow><TableCell colSpan={3} className="text-muted-foreground">Wczytywanie…</TableCell></TableRow>}
          {isError && <TableRow><TableCell colSpan={3} className="text-muted-foreground">Nie udało się wczytać użytkowników.</TableCell></TableRow>}
          {data?.users.map((u) => (
            <TableRow key={u.user_id} data-testid={`admin-user-row-${u.user_id}`}>
              <TableCell>{u.name || "—"}</TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell>
                <Select value={u.role} onValueChange={(v: string) => m.mutate({ id: u.user_id, role: v })}>
                  <SelectTrigger size="sm" className="w-44" data-testid="admin-user-role-select">
                    <SelectValue>{(v) => ROLE_LABELS[v as string] ?? (v as string)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {data.roles.map((r) => <SelectItem key={r} value={r}>{ROLE_LABELS[r] ?? r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
