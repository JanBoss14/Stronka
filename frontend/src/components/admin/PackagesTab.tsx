import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiDelete, apiGet, apiPost, apiPut, apiUpload } from "@/lib/api";
import { formatPLN, packageImage } from "@/lib/format";
import type { Package, PackageIn, UploadOut } from "@/lib/types";

const EMPTY: PackageIn = { name: "", subtitle: "", description: "", price: 0, features: [], badge: "", is_popular: false, image_path: null, image_url: null, active: true, sort: 10 };

function PackageDialog({ initial, onClose }: { initial: Package | null | "new"; onClose: () => void }) {
  const qc = useQueryClient();
  const isNew = initial === "new";
  const base: PackageIn = initial && initial !== "new" ? { ...initial } : EMPTY;
  const [form, setForm] = useState<PackageIn>(base);
  const [features, setFeatures] = useState(base.features.join("\n"));
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const save = useMutation({
    mutationFn: (body: PackageIn) =>
      isNew ? apiPost<Package>("/admin/packages", body) : apiPut<Package>(`/admin/packages/${(initial as Package).id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "packages"] });
      qc.invalidateQueries({ queryKey: ["packages"] });
      toast.success("Zapisano pakiet");
      onClose();
    },
    onError: () => toast.error("Nie udało się zapisać pakietu"),
  });

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return toast.error("Plik jest za duży (max 8 MB)");
    setUploading(true);
    try {
      const rec = await apiUpload<UploadOut>("/admin/upload", file);
      setForm((f) => ({ ...f, image_path: rec.storage_path }));
      toast.success("Zdjęcie przesłane");
    } catch (e) {
      const detail = e instanceof ApiError && e.body && typeof e.body === "object" && "detail" in e.body ? String((e.body as { detail: unknown }).detail) : "Nie udało się przesłać zdjęcia";
      toast.error(detail);
    } finally {
      setUploading(false);
    }
  };

  const preview = packageImage(form);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl" data-testid="admin-package-dialog">
        <DialogHeader><DialogTitle>{isNew ? "Nowy pakiet" : "Edytuj pakiet"}</DialogTitle></DialogHeader>
        <form
          id="pkg-form"
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate({ ...form, features: features.split("\n").map((s) => s.trim()).filter(Boolean) });
          }}
        >
          <div className="flex items-center gap-4">
            <div className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted">
              {preview ? <img src={preview} alt="" className="size-full object-cover" data-testid="admin-package-image-preview" /> : <ImagePlus className="size-6 text-muted-foreground" />}
            </div>
            <div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} data-testid="admin-package-image-input" />
              <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()} data-testid="admin-package-image-upload">
                <ImagePlus className="size-4" /> {uploading ? "Przesyłanie…" : "Prześlij zdjęcie"}
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, WEBP · max 8 MB</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="p-name">Nazwa *</Label><Input id="p-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="admin-package-name" /></div>
            <div className="space-y-2"><Label htmlFor="p-price">Cena netto (PLN) *</Label><Input id="p-price" type="number" min={0} required value={String(form.price)} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} data-testid="admin-package-price" /></div>
            <div className="space-y-2"><Label htmlFor="p-sub">Podtytuł</Label><Input id="p-sub" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} data-testid="admin-package-subtitle" /></div>
            <div className="space-y-2"><Label htmlFor="p-badge">Etykieta</Label><Input id="p-badge" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} data-testid="admin-package-badge" /></div>
            <div className="space-y-2"><Label htmlFor="p-sort">Kolejność</Label><Input id="p-sort" type="number" value={String(form.sort)} onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })} data-testid="admin-package-sort" /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="p-desc">Opis</Label><Textarea id="p-desc" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="admin-package-description" /></div>
          <div className="space-y-2"><Label htmlFor="p-feat">Cechy (jedna na linię)</Label><Textarea id="p-feat" rows={5} value={features} onChange={(e) => setFeatures(e.target.value)} data-testid="admin-package-features" /></div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_popular} onCheckedChange={(v) => setForm({ ...form, is_popular: !!v })} data-testid="admin-package-popular" /> Wyróżniony</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: !!v })} data-testid="admin-package-active" /> Widoczny w sklepie</label>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Anuluj</Button>
          <Button type="submit" form="pkg-form" disabled={save.isPending || uploading} data-testid="admin-package-form-submit">{save.isPending ? "Zapisywanie…" : "Zapisz"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PackagesTab() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Package | null | "new">(null);
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "packages"], queryFn: () => apiGet<Package[]>("/admin/packages") });
  const del = useMutation({
    mutationFn: (id: string) => apiDelete(`/admin/packages/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "packages"] });
      qc.invalidateQueries({ queryKey: ["packages"] });
      toast.success("Usunięto pakiet");
    },
  });
  return (
    <div className="space-y-4">
      <Button onClick={() => setEditing("new")} data-testid="admin-package-add"><Plus className="size-4" /> Dodaj pakiet</Button>
      {isLoading && <div className="h-40 animate-pulse rounded-xl bg-card" />}
      {isError && <p className="text-muted-foreground">Nie udało się wczytać pakietów.</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="admin-packages-list">
        {data?.map((p) => (
          <div key={p.id} className="overflow-hidden rounded-xl border border-border bg-card" data-testid={`admin-package-${p.id}`}>
            {packageImage(p) ? <img src={packageImage(p)} alt={p.name} className="h-32 w-full object-cover" /> : <div className="h-32 bg-muted" />}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-heading text-lg font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.subtitle}</p>
                </div>
                <p className="font-mono">{formatPLN(p.price)}</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{p.active ? "Widoczny" : "Ukryty"}{p.is_popular ? " · Wyróżniony" : ""}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(p)} data-testid={`admin-package-edit-${p.id}`}><Pencil className="size-3.5" /> Edytuj</Button>
                <Button size="sm" variant="destructive" onClick={() => confirm(`Usunąć ${p.name}?`) && del.mutate(p.id)} data-testid={`admin-package-delete-${p.id}`}><Trash2 className="size-3.5" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing && <PackageDialog key={editing === "new" ? "new" : editing.id} initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
